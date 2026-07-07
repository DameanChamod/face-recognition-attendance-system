import axios from "axios";
import { useEffect, useMemo, useState } from "react";

type Student = {
  student_id: string;
  student_name: string;
  photo_url: string;
};

type Attendance = {
  attendance_id: number;
  student_id: string;
  student_name: string;
  attendance_date: string;
  attendance_time: string;
  kiosk_id: string;
  status: string;
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    font-family: 'Inter', Arial, sans-serif;
    background: #071426;
    color: #e5eef8;
  }

  .page {
    min-height: 100vh;
    padding: 28px 20px 60px;
  }

  .container {
    max-width: 1180px;
    margin: 0 auto;
  }

  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 26px;
  }

  .brand h1 {
    margin: 0;
    font-size: 28px;
    font-weight: 700;
    letter-spacing: -0.5px;
  }

  .brand p {
    margin: 6px 0 0;
    color: #8da2ba;
    font-size: 14px;
  }

  .top-actions {
    display: flex;
    gap: 10px;
    align-items: center;
  }

  .btn {
    border: none;
    border-radius: 10px;
    padding: 10px 14px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    background: #2563eb;
    color: white;
    transition: 0.15s ease;
  }

  .btn:hover {
    background: #1d4ed8;
  }

  .btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .btn.secondary {
    background: #17263b;
    color: #cbd5e1;
    border: 1px solid #26384f;
  }

  .btn.secondary:hover {
    background: #20324a;
  }

  .btn.danger {
    background: #dc2626;
  }

  .btn.danger:hover {
    background: #b91c1c;
  }

  .btn.small {
    padding: 7px 10px;
    font-size: 12px;
    border-radius: 8px;
  }

  .link {
    color: #f4c542;
    font-size: 14px;
    font-weight: 600;
    text-decoration: none;
  }

  .grid-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
    margin-bottom: 18px;
  }

  .stat-card {
    background: #0f2136;
    border: 1px solid #213247;
    border-radius: 16px;
    padding: 20px;
  }

  .stat-label {
    color: #8da2ba;
    font-size: 13px;
    margin-bottom: 8px;
  }

  .stat-value {
    font-size: 34px;
    font-weight: 700;
    color: #22c55e;
  }

  .card {
    background: #0f2136;
    border: 1px solid #213247;
    border-radius: 16px;
    padding: 22px;
    margin-bottom: 18px;
  }

  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    margin-bottom: 18px;
  }

  .card-header h2 {
    margin: 0;
    font-size: 20px;
    color: #f4c542;
  }

  .register-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }

  .form-row {
    margin-top: 14px;
  }

  .input {
    width: 100%;
    height: 42px;
    padding: 0 13px;
    border-radius: 10px;
    border: 1px solid #2b4058;
    background: #0a192a;
    color: #e5eef8;
    outline: none;
    font-size: 14px;
  }

  .input::placeholder {
    color: #6b7f96;
  }

  .input:focus {
    border-color: #2563eb;
  }

  .file-input {
    width: 100%;
    padding: 11px;
    border-radius: 10px;
    border: 1px dashed #3a506b;
    background: #0a192a;
    color: #cbd5e1;
  }

  .form-actions {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 16px;
    flex-wrap: wrap;
  }

  .message {
    font-size: 14px;
    font-weight: 600;
  }

  .message.success {
    color: #22c55e;
  }

  .message.error {
    color: #ef4444;
  }

  .main-grid {
    display: grid;
    grid-template-columns: 0.9fr 1.5fr;
    gap: 18px;
  }

  .toolbar {
    display: flex;
    gap: 10px;
    align-items: center;
    margin-bottom: 14px;
    flex-wrap: wrap;
  }

  .search-input {
    width: 100%;
  }

  .muted {
    color: #8da2ba;
    font-size: 13px;
    margin: 0 0 14px;
  }

  .field-label {
    display: block;
    color: #8da2ba;
    font-size: 13px;
    margin-bottom: 6px;
    font-weight: 600;
  }

  .table-wrap {
    overflow-x: auto;
  }

  table {
    width: 100%;
    border-collapse: collapse;
  }

  th {
    text-align: left;
    color: #f4c542;
    font-size: 13px;
    font-weight: 700;
    padding: 12px 10px;
    border-bottom: 1px solid #25384e;
    white-space: nowrap;
  }

  td {
    padding: 12px 10px;
    border-bottom: 1px solid #1c2d42;
    font-size: 14px;
    vertical-align: middle;
  }

  tr:last-child td {
    border-bottom: none;
  }

  .avatar {
    width: 42px;
    height: 42px;
    border-radius: 10px;
    object-fit: cover;
    border: 1px solid #314762;
  }

  .student-name {
    font-weight: 600;
    white-space: nowrap;
  }

  .student-id {
    color: #9fb3ca;
    font-size: 13px;
    white-space: nowrap;
  }

  .actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  .edit-input {
    min-width: 150px;
    height: 34px;
    padding: 0 10px;
    border-radius: 8px;
    border: 1px solid #2563eb;
    background: #0a192a;
    color: white;
    outline: none;
  }

  .status {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: rgba(34,197,94,0.12);
    color: #22c55e;
    padding: 5px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
  }

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #22c55e;
  }

  .nowrap {
    white-space: nowrap;
  }

  .empty {
    text-align: center;
    color: #8da2ba;
    padding: 26px;
  }

  .loading {
    color: #8da2ba;
  }

  @media (max-width: 1000px) {
    .main-grid,
    .grid-stats,
    .register-grid {
      grid-template-columns: 1fr;
    }

    .topbar {
      flex-direction: column;
      align-items: flex-start;
      gap: 14px;
    }
  }
`;

export default function AdminPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);

  const [studentId, setStudentId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [frontPhoto, setFrontPhoto] = useState<File | null>(null);
  const [leftPhoto, setLeftPhoto] = useState<File | null>(null);
  const [rightPhoto, setRightPhoto] = useState<File | null>(null);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [registering, setRegistering] = useState(false);

  const [studentSearch, setStudentSearch] = useState("");
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [attendanceDate, setAttendanceDate] = useState("");
  const [presentCount, setPresentCount] = useState(0);

  const API_BASE = "http://127.0.0.1:8000";

  useEffect(() => {
    loadData();
  }, []);

  const filteredStudents = useMemo(() => {
    const query = studentSearch.trim().toLowerCase();

    if (!query) return students;

    return students.filter((student) => {
      return (
        student.student_id.toLowerCase().includes(query) ||
        student.student_name.toLowerCase().includes(query)
      );
    });
  }, [students, studentSearch]);

  const calculatePresentCount = (records: Attendance[]) => {
    const uniqueStudents = new Set(records.map((record) => record.student_id));
    setPresentCount(uniqueStudents.size);
  };

  const loadData = async () => {
    setLoading(true);

    try {
      const studentsRes = await axios.get(`${API_BASE}/api/students`);
      const attendanceRes = await axios.get(`${API_BASE}/api/attendance`);

      const records = attendanceRes.data.records || [];

      setStudents(studentsRes.data.students || []);
      setAttendance(records);
      calculatePresentCount(records);
      setAttendanceDate("");
    } catch (error) {
      console.error("Admin dashboard error:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadAttendanceByDate = async (date: string) => {
    if (!date) return;

    try {
      const attendanceRes = await axios.get(`${API_BASE}/api/attendance/filter`, {
        params: { date },
      });

      const records = attendanceRes.data.records || [];

      setAttendance(records);
      calculatePresentCount(records);
    } catch (error) {
      console.error("Attendance filter error:", error);
    }
  };

  const clearAttendanceFilter = async () => {
    setAttendanceDate("");
    await loadData();
  };

  const exportAttendance = () => {
    const url = attendanceDate
      ? `${API_BASE}/api/attendance/export?date=${attendanceDate}`
      : `${API_BASE}/api/attendance/export`;

    window.open(url, "_blank");
  };

  const registerStudent = async () => {
    if (
      !studentId.trim() ||
      !studentName.trim() ||
      !frontPhoto ||
      !leftPhoto ||
      !rightPhoto
    ) {
      setMessageType("error");
      setMessage(
        "Please enter student ID, student name, front photo, left photo, and right photo."
      );
      return;
    }

    setRegistering(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("student_id", studentId.trim());
      formData.append("student_name", studentName.trim());
      formData.append("front_photo", frontPhoto);
      formData.append("left_photo", leftPhoto);
      formData.append("right_photo", rightPhoto);

      const response = await axios.post(
        `${API_BASE}/api/students/register`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.success) {
        setMessageType("success");
        setMessage(response.data.message || "Student registered successfully.");

        setStudentId("");
        setStudentName("");
        setFrontPhoto(null);
        setLeftPhoto(null);
        setRightPhoto(null);

        const frontInput = document.getElementById(
          "front-photo-input"
        ) as HTMLInputElement | null;

        const leftInput = document.getElementById(
          "left-photo-input"
        ) as HTMLInputElement | null;

        const rightInput = document.getElementById(
          "right-photo-input"
        ) as HTMLInputElement | null;

        if (frontInput) frontInput.value = "";
        if (leftInput) leftInput.value = "";
        if (rightInput) rightInput.value = "";

        await loadData();
      } else {
        setMessageType("error");
        setMessage(response.data.message || "Student registration failed.");
      }
    } catch (err: any) {
      console.error("Student registration error:", err);

      setMessageType("error");
      setMessage(
        err?.response?.data?.message ||
          "Failed to register student. Please try again."
      );
    } finally {
      setRegistering(false);
    }
  };

  const startEdit = (student: Student) => {
    setEditingStudentId(student.student_id);
    setEditingName(student.student_name);
  };

  const cancelEdit = () => {
    setEditingStudentId(null);
    setEditingName("");
  };

  const saveStudentEdit = async (studentIdToUpdate: string) => {
    if (!editingName.trim()) {
      setMessageType("error");
      setMessage("Student name cannot be empty.");
      return;
    }

    setSavingEdit(true);

    try {
      const formData = new FormData();
      formData.append("student_name", editingName.trim());

      const response = await axios.put(
        `${API_BASE}/api/students/${studentIdToUpdate}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setMessageType("success");
      setMessage(response.data.message || "Student updated successfully.");

      setEditingStudentId(null);
      setEditingName("");

      await loadData();
    } catch (err: any) {
      console.error("Student update error:", err);
      setMessageType("error");
      setMessage(err?.response?.data?.message || "Failed to update student.");
    } finally {
      setSavingEdit(false);
    }
  };

  const deleteStudentById = async (studentIdToDelete: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete student ${studentIdToDelete}?`
    );

    if (!confirmed) return;

    try {
      const response = await axios.delete(
        `${API_BASE}/api/students/${studentIdToDelete}`
      );

      setMessageType("success");
      setMessage(response.data.message || "Student deleted successfully.");

      await loadData();
    } catch (err: any) {
      console.error("Student delete error:", err);
      setMessageType("error");
      setMessage(err?.response?.data?.message || "Failed to delete student.");
    }
  };

  const formatTime = (value: string) => {
    if (!value) return "-";

    return new Date(value).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const logout = () => {
    window.location.href = "/login";
  };

  return (
    <>
      <style>{css}</style>

      <div className="page">
        <div className="container">
          <div className="topbar">
            <div className="brand">
              <h1>Admin Dashboard</h1>
              <p>Face Recognition Attendance System</p>
            </div>

            <div className="top-actions">
              <button className="btn secondary" onClick={loadData}>
                Refresh
              </button>

              <button className="btn secondary" onClick={logout}>
                Logout
              </button>

              <a className="link" href="/kiosk">
                Open Kiosk
              </a>
            </div>
          </div>

          <div className="grid-stats">
            <div className="stat-card">
              <div className="stat-label">Registered Students</div>
              <div className="stat-value">{students.length}</div>
            </div>

            <div className="stat-card">
              <div className="stat-label">Attendance Records</div>
              <div className="stat-value">{attendance.length}</div>
            </div>

            <div className="stat-card">
              <div className="stat-label">Students Present</div>
              <div className="stat-value">{presentCount}</div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2>Register New Student</h2>
            </div>

            <div className="register-grid">
              <input
                className="input"
                type="text"
                placeholder="Student ID"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
              />

              <input
                className="input"
                type="text"
                placeholder="Student Name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
              />
            </div>

            <div className="form-row">
              <label className="field-label" htmlFor="front-photo-input">
                Front Face Photo
              </label>
              <input
                id="front-photo-input"
                className="file-input"
                type="file"
                accept="image/*"
                onChange={(e) => setFrontPhoto(e.target.files?.[0] || null)}
              />
            </div>

            <div className="form-row">
              <label className="field-label" htmlFor="left-photo-input">
                Left Side Photo
              </label>
              <input
                id="left-photo-input"
                className="file-input"
                type="file"
                accept="image/*"
                onChange={(e) => setLeftPhoto(e.target.files?.[0] || null)}
              />
            </div>

            <div className="form-row">
              <label className="field-label" htmlFor="right-photo-input">
                Right Side Photo
              </label>
              <input
                id="right-photo-input"
                className="file-input"
                type="file"
                accept="image/*"
                onChange={(e) => setRightPhoto(e.target.files?.[0] || null)}
              />
            </div>

            <div className="form-actions">
              <button
                className="btn"
                onClick={registerStudent}
                disabled={registering}
              >
                {registering ? "Registering..." : "Register Student"}
              </button>

              {message && (
                <span className={`message ${messageType}`}>{message}</span>
              )}
            </div>
          </div>

          {loading ? (
            <p className="loading">Loading dashboard...</p>
          ) : (
            <div className="main-grid">
              <div className="card">
                <div className="card-header">
                  <h2>Students</h2>
                </div>

                <div className="toolbar">
                  <input
                    className="input search-input"
                    placeholder="Search by ID or name..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                  />
                </div>

                <p className="muted">
                  Showing {filteredStudents.length} of {students.length} students
                </p>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Photo</th>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredStudents.map((student) => {
                        const isEditing = editingStudentId === student.student_id;

                        return (
                          <tr key={student.student_id}>
                            <td>
                              <img
                                className="avatar"
                                src={student.photo_url}
                                alt={student.student_name}
                              />
                            </td>

                            <td>
                              <span className="student-id">
                                {student.student_id}
                              </span>
                            </td>

                            <td>
                              {isEditing ? (
                                <input
                                  className="edit-input"
                                  value={editingName}
                                  onChange={(e) => setEditingName(e.target.value)}
                                />
                              ) : (
                                <span className="student-name">
                                  {student.student_name}
                                </span>
                              )}
                            </td>

                            <td>
                              <div className="actions">
                                {isEditing ? (
                                  <>
                                    <button
                                      className="btn small"
                                      onClick={() =>
                                        saveStudentEdit(student.student_id)
                                      }
                                      disabled={savingEdit}
                                    >
                                      Save
                                    </button>

                                    <button
                                      className="btn secondary small"
                                      onClick={cancelEdit}
                                    >
                                      Cancel
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      className="btn secondary small"
                                      onClick={() => startEdit(student)}
                                    >
                                      Edit
                                    </button>

                                    <button
                                      className="btn danger small"
                                      onClick={() =>
                                        deleteStudentById(student.student_id)
                                      }
                                    >
                                      Delete
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}

                      {filteredStudents.length === 0 && (
                        <tr>
                          <td className="empty" colSpan={4}>
                            No students found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h2>Attendance Records</h2>

                  <button className="btn secondary small" onClick={exportAttendance}>
                    Export CSV
                  </button>
                </div>

                <div className="toolbar">
                  <input
                    className="input"
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    style={{ maxWidth: 170 }}
                  />

                  <button
                    className="btn small"
                    onClick={() => loadAttendanceByDate(attendanceDate)}
                    disabled={!attendanceDate}
                  >
                    Filter
                  </button>

                  <button
                    className="btn secondary small"
                    onClick={clearAttendanceFilter}
                  >
                    Clear
                  </button>
                </div>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Record ID</th>
                        <th>Student</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {attendance.map((record) => (
                        <tr key={record.attendance_id}>
                          <td className="nowrap">{record.attendance_id}</td>

                          <td>
                            <div className="student-name">
                              {record.student_name}
                            </div>
                            <div className="student-id">
                              {record.student_id}
                            </div>
                          </td>

                          <td className="nowrap">{record.attendance_date}</td>

                          <td className="nowrap">
                            {formatTime(record.attendance_time)}
                          </td>

                          <td>
                            <span className="status">
                              <span className="status-dot" />
                              {record.status}
                            </span>
                          </td>
                        </tr>
                      ))}

                      {attendance.length === 0 && (
                        <tr>
                          <td className="empty" colSpan={5}>
                            No attendance records found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
