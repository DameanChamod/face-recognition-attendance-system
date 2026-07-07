# Face Recognition Attendance System

## Overview

The Face Recognition Attendance System is a web-based application developed to automate student attendance using facial recognition technology. Instead of manually marking attendance, students simply stand in front of a kiosk camera where the system identifies registered students and records attendance automatically.

The application consists of an **Admin Dashboard** for student and attendance management and an **Attendance Kiosk** for automated attendance recording.

---

## Features

- Administrator login
- Student registration
- Front, left-side, and right-side face registration
- Automatic facial embedding generation
- Multiple student recognition
- Automatic attendance recording
- Student management (Search, Edit, Delete)
- Attendance records
- Attendance filtering by date
- Attendance summary
- CSV attendance export
- PostgreSQL database integration

---

## Technologies Used

### Frontend

- React
- TypeScript
- Vite
- Axios

### Backend

- FastAPI
- Python

### Database

- PostgreSQL

### Face Recognition

- InsightFace (buffalo_s)
- OpenCV

---

## Project Structure

```
FaceRecognitionAttendanceSystem
│
├── backend
│   ├── app
│   ├── services
│   ├── data
│   └── requirements.txt
│
├── frontend
│   ├── src
│   ├── public
│   └── package.json
│
└── README.md
```

---

## Installation

### Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/face-recognition-attendance-system.git
```

### Backend

```bash
cd backend

python -m venv venv

venv\Scripts\activate

pip install -r requirements.txt

uvicorn app.main:app --reload
```

---

### Frontend

```bash
cd frontend

npm install

npm run dev
```

---

## Application URLs

Frontend

```
http://localhost:5173
```

Backend

```
http://127.0.0.1:8000
```

API Documentation (if enabled)

```
http://127.0.0.1:8000/docs
```

---

## Workflow

1. Administrator logs into the system.
2. Register a student by uploading front, left-side, and right-side facial images.
3. InsightFace generates facial embeddings.
4. Student information and embeddings are stored in PostgreSQL.
5. Students approach the attendance kiosk.
6. The camera detects one or more faces.
7. The system recognises registered students.
8. Attendance is automatically recorded.
9. Attendance records are displayed in the Admin Dashboard.

---

## Future Improvements

- Cloud deployment
- Mobile application
- Email notifications
- Advanced attendance analytics
- Role-based user management

---

## Developer

**T.G. Damean Chamod Sanjana**



---

