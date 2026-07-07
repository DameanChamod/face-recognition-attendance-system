import json
import psycopg2
from psycopg2.extras import RealDictCursor


DB_CONFIG = {
    "host": "localhost",
    "database": "face_attendance_db",
    "user": "postgres",
    "password": "admin123",
    "port": 5432,
}


def get_connection():
    return psycopg2.connect(
        host=DB_CONFIG["host"],
        database=DB_CONFIG["database"],
        user=DB_CONFIG["user"],
        password=DB_CONFIG["password"],
        port=DB_CONFIG["port"],
        cursor_factory=RealDictCursor,
    )


def init_db():
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        CREATE TABLE IF NOT EXISTS students (
            student_id VARCHAR(50) PRIMARY KEY,
            student_name VARCHAR(150) NOT NULL,
            photo_url TEXT,
            status VARCHAR(20) DEFAULT 'ACTIVE',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS face_embeddings (
            embedding_id SERIAL PRIMARY KEY,
            student_id VARCHAR(50) REFERENCES students(student_id) ON DELETE CASCADE,
            embedding JSONB NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS attendance (
            attendance_id SERIAL PRIMARY KEY,
            student_id VARCHAR(50) REFERENCES students(student_id) ON DELETE CASCADE,
            student_name VARCHAR(150) NOT NULL,
            attendance_date DATE NOT NULL,
            attendance_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            kiosk_id VARCHAR(50) DEFAULT 'KIOSK_001',
            status VARCHAR(20) DEFAULT 'PRESENT',
            UNIQUE(student_id, attendance_date)
        );
    """)

    conn.commit()
    cur.close()
    conn.close()


def save_student(student_id, student_name, photo_url, embedding):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        INSERT INTO students (student_id, student_name, photo_url)
        VALUES (%s, %s, %s)
        ON CONFLICT (student_id)
        DO UPDATE SET
            student_name = EXCLUDED.student_name,
            photo_url = EXCLUDED.photo_url,
            status = 'ACTIVE';
    """, (student_id, student_name, photo_url))

    cur.execute("""
        INSERT INTO face_embeddings (student_id, embedding)
        VALUES (%s, %s);
    """, (student_id, json.dumps(embedding)))

    conn.commit()
    cur.close()
    conn.close()


def add_embedding(student_id, embedding):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        INSERT INTO face_embeddings (student_id, embedding)
        VALUES (%s, %s);
    """, (student_id, json.dumps(embedding)))

    conn.commit()
    cur.close()
    conn.close()


def student_exists(student_id):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        SELECT student_id
        FROM students
        WHERE student_id = %s;
    """, (student_id,))

    row = cur.fetchone()

    cur.close()
    conn.close()

    return row is not None


def get_all_students_with_embeddings():
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        SELECT
            s.student_id,
            s.student_name,
            s.photo_url,
            e.embedding_id,
            e.embedding
        FROM students s
        JOIN face_embeddings e
        ON s.student_id = e.student_id
        WHERE s.status = 'ACTIVE'
        ORDER BY s.student_id, e.embedding_id;
    """)

    rows = cur.fetchall()

    cur.close()
    conn.close()

    return rows


def mark_attendance_db(student_id, student_name, kiosk_id="KIOSK_001"):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        INSERT INTO attendance (
            student_id,
            student_name,
            attendance_date,
            kiosk_id
        )
        VALUES (%s, %s, CURRENT_DATE, %s)
        ON CONFLICT (student_id, attendance_date)
        DO NOTHING
        RETURNING attendance_id;
    """, (student_id, student_name, kiosk_id))

    inserted = cur.fetchone()

    conn.commit()
    cur.close()
    conn.close()

    return inserted is not None


def get_attendance_records():
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        SELECT
            attendance_id,
            student_id,
            student_name,
            attendance_date,
            attendance_time,
            kiosk_id,
            status
        FROM attendance
        ORDER BY attendance_time DESC;
    """)

    rows = cur.fetchall()

    cur.close()
    conn.close()

    return rows


def get_students():
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        SELECT
            student_id,
            student_name,
            photo_url,
            status,
            created_at
        FROM students
        ORDER BY created_at DESC;
    """)

    rows = cur.fetchall()

    cur.close()
    conn.close()

    return rows


def update_student(student_id, student_name):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        UPDATE students
        SET student_name = %s
        WHERE student_id = %s;
    """, (student_name, student_id))

    conn.commit()
    cur.close()
    conn.close()


def get_student_photo_url(student_id):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        SELECT photo_url
        FROM students
        WHERE student_id = %s;
    """, (student_id,))

    row = cur.fetchone()

    cur.close()
    conn.close()

    if row:
        return row["photo_url"]

    return None


def delete_student(student_id):
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        DELETE FROM students
        WHERE student_id = %s;
    """, (student_id,))

    conn.commit()
    cur.close()
    conn.close()


def get_attendance_records_by_date(attendance_date=None):
    conn = get_connection()
    cur = conn.cursor()

    if attendance_date:
        cur.execute("""
            SELECT
                attendance_id,
                student_id,
                student_name,
                attendance_date,
                attendance_time,
                kiosk_id,
                status
            FROM attendance
            WHERE attendance_date = %s
            ORDER BY attendance_time DESC;
        """, (attendance_date,))
    else:
        cur.execute("""
            SELECT
                attendance_id,
                student_id,
                student_name,
                attendance_date,
                attendance_time,
                kiosk_id,
                status
            FROM attendance
            ORDER BY attendance_time DESC;
        """)

    rows = cur.fetchall()

    cur.close()
    conn.close()

    return rows