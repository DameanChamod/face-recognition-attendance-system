from fastapi import FastAPI, UploadFile, File, Form, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import StreamingResponse

import cv2
import numpy as np
import os
import csv
from io import StringIO

from app.services.face_engine import FaceEngine
from app.database import (
    init_db,
    save_student,
    add_embedding,
    get_all_students_with_embeddings,
    mark_attendance_db,
    get_attendance_records,
    get_attendance_records_by_date,
    update_student,
    delete_student,
    get_student_photo_url,
    student_exists,
)

app = FastAPI()

face_engine = FaceEngine()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/data", StaticFiles(directory="data"), name="data")

students_db = {}
SIMILARITY_THRESHOLD = 0.40


@app.on_event("startup")
def startup():
    init_db()
    load_students_from_postgres()


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/ready")
def ready():
    return {"status": "ready"}


def decode_image(content: bytes):
    np_arr = np.frombuffer(content, np.uint8)
    img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    return img


def load_students_from_postgres():
    global students_db

    rows = get_all_students_with_embeddings()
    students_db = {}

    for row in rows:
        student_id = row["student_id"]

        if student_id not in students_db:
            students_db[student_id] = {
                "student_id": row["student_id"],
                "student_name": row["student_name"],
                "photo_url": row["photo_url"],
                "embeddings": [],
            }

        students_db[student_id]["embeddings"].append(row["embedding"])

    print(f"Loaded {len(students_db)} students from PostgreSQL")


def recognize_embedding(query_embedding):
    best_match = None
    best_score = -1.0

    for _, student in students_db.items():
        for stored_embedding in student["embeddings"]:
            score = face_engine.cosine_similarity(
                query_embedding,
                stored_embedding,
            )

            if score > best_score:
                best_score = score
                best_match = student

    if not best_match or best_score < SIMILARITY_THRESHOLD:
        return None, best_score

    return best_match, best_score


def save_uploaded_file(student_id, label, file_extension, content):
    os.makedirs("data/student_photos", exist_ok=True)

    photo_filename = f"{student_id}_{label}{file_extension}"

    photo_path = os.path.join(
        "data",
        "student_photos",
        photo_filename,
    )

    with open(photo_path, "wb") as f:
        f.write(content)

    return photo_path


@app.post("/api/debug/detect")
async def detect(file: UploadFile = File(...)):
    content = await file.read()
    img = decode_image(content)

    if img is None:
        return {
            "faces": 0,
            "status": "INVALID_IMAGE",
            "has_embedding": False,
        }

    faces = face_engine.get_faces(img)
    face_count = len(faces)

    if face_count == 0:
        status = "NO_FACE"
    else:
        status = "OK"

    return {
        "faces": face_count,
        "status": status,
        "has_embedding": face_count > 0,
    }


@app.post("/api/attendance/mark")
async def mark_attendance(file: UploadFile = File(...)):
    content = await file.read()
    img = decode_image(content)

    if img is None:
        return {
            "success": False,
            "marked": False,
            "recognized": False,
            "recognized_students": [],
            "message": "Invalid image",
        }

    detected_faces = face_engine.get_faces(img)
    face_count = len(detected_faces)

    if face_count == 0:
        return {
            "success": False,
            "marked": False,
            "recognized": False,
            "recognized_students": [],
            "faces": 0,
            "status": "NO_FACE",
            "message": "No face detected",
        }

    if len(students_db) == 0:
        return {
            "success": False,
            "marked": False,
            "recognized": False,
            "recognized_students": [],
            "faces": face_count,
            "status": "NO_STUDENTS",
            "message": "No registered students found",
        }

    recognized_students = []
    seen_student_ids = set()

    for face in detected_faces:
        query_embedding = face["embedding"]

        best_match, best_score = recognize_embedding(query_embedding)

        if not best_match:
            continue

        student_id = best_match["student_id"]

        if student_id in seen_student_ids:
            continue

        seen_student_ids.add(student_id)

        inserted = mark_attendance_db(
            student_id=best_match["student_id"],
            student_name=best_match["student_name"],
            kiosk_id="KIOSK_001",
        )

        if inserted:
            attendance_message = "Attendance marked"
            marked = True
        else:
            attendance_message = "Already marked today"
            marked = False

        recognized_students.append({
            "student_id": best_match["student_id"],
            "student_name": best_match["student_name"],
            "photo_url": best_match["photo_url"],
            "marked": marked,
            "message": attendance_message,
            "similarity": round(best_score, 4),
            "bbox": face["bbox"],
        })

    if len(recognized_students) == 0:
        return {
            "success": True,
            "marked": False,
            "recognized": False,
            "recognized_students": [],
            "faces": face_count,
            "status": "UNKNOWN",
            "message": "Face not recognized",
        }

    first_student = recognized_students[0]

    return {
        "success": True,
        "marked": any(student["marked"] for student in recognized_students),
        "recognized": True,
        "recognized_students": recognized_students,
        "student": {
            "student_id": first_student["student_id"],
            "student_name": first_student["student_name"],
            "photo_url": first_student["photo_url"],
        },
        "faces": face_count,
        "status": "RECOGNIZED",
        "message": f"{len(recognized_students)} student(s) recognized",
    }


@app.post("/api/students/register")
async def register_student(
    student_id: str = Form(...),
    student_name: str = Form(...),
    front_photo: UploadFile = File(...),
    left_photo: UploadFile = File(...),
    right_photo: UploadFile = File(...),
):
    if student_exists(student_id):
        return {
            "success": False,
            "message": "Student ID already exists",
        }

    uploaded_photos = [
        ("front", front_photo),
        ("left", left_photo),
        ("right", right_photo),
    ]

    processed_photos = []

    for label, uploaded_file in uploaded_photos:
        file_extension = os.path.splitext(uploaded_file.filename)[1]

        if file_extension == "":
            file_extension = ".jpg"

        content = await uploaded_file.read()
        img = decode_image(content)

        if img is None:
            return {
                "success": False,
                "message": f"Invalid {label} photo",
            }

        embedding = face_engine.get_embedding(img)

        if embedding is None:
            return {
                "success": False,
                "message": f"No face detected in {label} photo",
            }

        processed_photos.append({
            "label": label,
            "extension": file_extension,
            "content": content,
            "embedding": embedding.tolist(),
        })

    front_photo_path = None

    for photo in processed_photos:
        photo_path = save_uploaded_file(
            student_id=student_id,
            label=photo["label"],
            file_extension=photo["extension"],
            content=photo["content"],
        )

        if photo["label"] == "front":
            front_photo_path = photo_path

    photo_url = f"http://127.0.0.1:8000/{front_photo_path.replace(os.sep, '/')}"

    save_student(
        student_id=student_id,
        student_name=student_name,
        photo_url=photo_url,
        embedding=processed_photos[0]["embedding"],
    )

    add_embedding(
        student_id=student_id,
        embedding=processed_photos[1]["embedding"],
    )

    add_embedding(
        student_id=student_id,
        embedding=processed_photos[2]["embedding"],
    )

    load_students_from_postgres()

    return {
        "success": True,
        "message": "Student registered successfully with front, left, and right face photos",
        "student": {
            "student_id": student_id,
            "student_name": student_name,
            "photo_url": photo_url,
        },
    }


@app.put("/api/students/{student_id}")
def edit_student(
    student_id: str,
    student_name: str = Form(...),
):
    update_student(student_id, student_name)
    load_students_from_postgres()

    return {
        "success": True,
        "message": "Student updated successfully",
    }


@app.delete("/api/students/{student_id}")
def remove_student(student_id: str):
    photo_url = get_student_photo_url(student_id)

    if photo_url:
        photo_path = photo_url.replace("http://127.0.0.1:8000/", "")

        if os.path.exists(photo_path):
            os.remove(photo_path)

    photos_dir = os.path.join("data", "student_photos")

    if os.path.exists(photos_dir):
        for filename in os.listdir(photos_dir):
            if filename.startswith(f"{student_id}_") or filename.startswith(student_id):
                file_path = os.path.join(photos_dir, filename)

                if os.path.exists(file_path):
                    os.remove(file_path)

    delete_student(student_id)
    load_students_from_postgres()

    return {
        "success": True,
        "message": "Student deleted successfully",
    }


@app.get("/api/students")
def get_students():
    return {
        "count": len(students_db),
        "students": [
            {
                "student_id": s["student_id"],
                "student_name": s["student_name"],
                "photo_url": s["photo_url"],
                "embedding_count": len(s["embeddings"]),
            }
            for s in students_db.values()
        ],
    }


@app.get("/api/attendance")
def get_attendance():
    records = get_attendance_records()

    return {
        "count": len(records),
        "records": records,
    }


@app.get("/api/attendance/filter")
def filter_attendance(date: str | None = Query(default=None)):
    records = get_attendance_records_by_date(date)

    return {
        "count": len(records),
        "records": records,
    }


@app.get("/api/attendance/summary")
def attendance_summary(date: str | None = Query(default=None)):
    records = get_attendance_records_by_date(date)

    unique_students = set()

    for record in records:
        unique_students.add(record["student_id"])

    return {
        "date": date,
        "total_records": len(records),
        "unique_students_present": len(unique_students),
    }


@app.get("/api/attendance/export")
def export_attendance(date: str | None = Query(default=None)):
    records = get_attendance_records_by_date(date)

    output = StringIO()

    writer = csv.writer(output)

    writer.writerow([
        "attendance_id",
        "student_id",
        "student_name",
        "attendance_date",
        "attendance_time",
        "kiosk_id",
        "status",
    ])

    for record in records:
        writer.writerow([
            record["attendance_id"],
            record["student_id"],
            record["student_name"],
            record["attendance_date"],
            record["attendance_time"],
            record["kiosk_id"],
            record["status"],
        ])

    output.seek(0)

    filename = "attendance_export.csv"

    if date:
        filename = f"attendance_{date}.csv"

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename={filename}",
        },
    )