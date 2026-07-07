import axios from "axios";
import { useEffect, useRef, useState } from "react";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=DM+Sans:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --navy: #0B1E3D;
    --blue: #1463F3;
    --blue-lt: #2D7BFF;
    --gold: #E8B84B;
    --white: #FFFFFF;
    --muted: #8A97B0;
    --green: #22C55E;
    --orange: #F59E0B;
    --red: #EF4444;
    --card-bg: rgba(255,255,255,0.04);
    --border: rgba(255,255,255,0.08);
    --font-head: 'Rajdhani', sans-serif;
    --font-body: 'DM Sans', sans-serif;
  }

  body { background: var(--navy); font-family: var(--font-body); }

  .kiosk-root {
    min-height: 100vh;
    display: grid;
    grid-template-rows: auto 1fr auto;
    background:
      radial-gradient(ellipse 80% 60% at 50% -10%, rgba(20,99,243,0.18) 0%, transparent 70%),
      radial-gradient(ellipse 40% 30% at 90% 80%, rgba(232,184,75,0.08) 0%, transparent 60%),
      var(--navy);
  }

  .kiosk-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 40px;
    border-bottom: 1px solid var(--border);
  }

  .kiosk-logo { display: flex; align-items: center; gap: 14px; }

  .kiosk-logo-mark {
    width: 44px;
    height: 44px;
    background: linear-gradient(135deg, var(--blue), var(--blue-lt));
    border-radius: 10px;
    display: grid;
    place-items: center;
    font-family: var(--font-head);
    font-weight: 700;
    font-size: 20px;
    color: #fff;
  }

  .kiosk-logo-text { font-family: var(--font-head); color: var(--white); }

  .kiosk-logo-text h1 {
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0.04em;
    line-height: 1.1;
  }

  .kiosk-logo-text p {
    font-size: 12px;
    color: var(--muted);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .kiosk-clock {
    font-family: var(--font-head);
    font-size: 28px;
    font-weight: 600;
    color: var(--white);
    letter-spacing: 0.06em;
  }

  .kiosk-clock span {
    font-size: 13px;
    color: var(--muted);
    display: block;
    text-align: right;
    margin-top: 2px;
  }

  .kiosk-main {
    display: grid;
    grid-template-columns: 1fr 420px;
    gap: 28px;
    padding: 28px 40px;
    align-items: start;
  }

  .camera-panel {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .camera-title,
  .result-title {
    font-family: var(--font-head);
    font-size: 13px;
    font-weight: 600;
    color: var(--muted);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .camera-title::before {
    content: '';
    display: block;
    width: 18px;
    height: 2px;
    background: var(--blue);
    border-radius: 2px;
  }

  .result-title::before {
    content: '';
    display: block;
    width: 18px;
    height: 2px;
    background: var(--gold);
    border-radius: 2px;
  }

  .camera-wrap {
    position: relative;
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid var(--border);
    box-shadow: 0 24px 64px rgba(0,0,0,0.5);
  }

  .camera-wrap video {
    display: block;
    width: 100%;
    aspect-ratio: 4/3;
    object-fit: cover;
    background: #000;
  }

  .camera-wrap::before, .camera-wrap::after {
    content: '';
    position: absolute;
    width: 28px;
    height: 28px;
    border-color: var(--blue-lt);
    border-style: solid;
    z-index: 10;
  }

  .camera-wrap::before {
    top: 12px;
    left: 12px;
    border-width: 2px 0 0 2px;
  }

  .camera-wrap::after {
    bottom: 12px;
    right: 12px;
    border-width: 0 2px 2px 0;
  }

  .camera-corner-tr, .camera-corner-bl {
    position: absolute;
    width: 28px;
    height: 28px;
    border-color: var(--blue-lt);
    border-style: solid;
    z-index: 10;
  }

  .camera-corner-tr {
    top: 12px;
    right: 12px;
    border-width: 2px 2px 0 0;
  }

  .camera-corner-bl {
    bottom: 12px;
    left: 12px;
    border-width: 0 0 2px 2px;
  }

  .status-row {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    border-radius: 100px;
    font-family: var(--font-head);
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .status-badge .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    animation: pulse 1.8s ease-in-out infinite;
  }

  @keyframes pulse {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.5); opacity: 0.6; }
  }

  .status-badge.ok {
    background: rgba(34,197,94,0.12);
    color: var(--green);
    border: 1px solid rgba(34,197,94,0.25);
  }

  .status-badge.ok .dot { background: var(--green); }

  .status-badge.wait {
    background: rgba(239,68,68,0.12);
    color: var(--red);
    border: 1px solid rgba(239,68,68,0.25);
  }

  .status-badge.wait .dot {
    background: var(--red);
    animation: none;
  }

  .status-badge.multi {
    background: rgba(245,158,11,0.12);
    color: var(--orange);
    border: 1px solid rgba(245,158,11,0.25);
  }

  .status-badge.multi .dot { background: var(--orange); }

  .face-count {
    font-family: var(--font-head);
    font-size: 14px;
    color: var(--muted);
    letter-spacing: 0.04em;
  }

  .face-count strong { color: var(--white); }

  .scan-label {
    font-family: var(--font-head);
    font-size: 13px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--blue-lt);
    opacity: 0;
  }

  .scan-label.active {
    opacity: 1;
    animation: blink 1.4s step-end infinite;
  }

  @keyframes blink {
    0%,100% { opacity: 1; }
    50% { opacity: 0.3; }
  }

  .result-panel {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .student-card {
    background: var(--card-bg);
    border: 1px solid var(--border);
    border-radius: 16px;
    overflow: hidden;
  }

  .student-card.recognized { border-color: rgba(34,197,94,0.3); }
  .student-card.unknown { border-color: rgba(239,68,68,0.2); }

  .student-card-top {
    padding: 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    background: linear-gradient(160deg, rgba(20,99,243,0.08) 0%, transparent 60%);
  }

  .student-name {
    font-family: var(--font-head);
    font-size: 26px;
    font-weight: 700;
    color: var(--white);
    text-align: center;
  }

  .student-empty-msg {
    font-family: var(--font-head);
    font-size: 18px;
    color: var(--muted);
    text-align: center;
  }

  .result-banner {
    border-radius: 12px;
    padding: 14px 18px;
    font-family: var(--font-head);
    font-size: 16px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .result-banner.success {
    background: rgba(34,197,94,0.1);
    color: var(--green);
    border: 1px solid rgba(34,197,94,0.2);
  }

  .result-banner.error {
    background: rgba(239,68,68,0.1);
    color: var(--red);
    border: 1px solid rgba(239,68,68,0.2);
  }

  .result-banner.neutral {
    background: rgba(255,255,255,0.04);
    color: var(--muted);
    border: 1px solid var(--border);
  }

  .kiosk-footer {
    padding: 16px 40px;
    border-top: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .kiosk-footer p {
    font-size: 12px;
    color: var(--muted);
  }

  .kiosk-footer-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--green);
    animation: pulse 2s ease-in-out infinite;
  }

  @media (max-width: 1100px) {
    .kiosk-main { grid-template-columns: 1fr; }
    .result-panel { max-width: 720px; }
  }

  @media (max-width: 768px) {
    .kiosk-header, .kiosk-main, .kiosk-footer {
      padding-left: 20px;
      padding-right: 20px;
    }

    .kiosk-header {
      flex-direction: column;
      gap: 14px;
      align-items: flex-start;
    }

    .kiosk-clock span { text-align: left; }
  }
`;

function LiveClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="kiosk-clock">
      {time.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })}
      <span>
        {time.toLocaleDateString([], {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        })}
      </span>
    </div>
  );
}

export default function KioskPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isSendingRef = useRef(false);
  const lastScanTimeRef = useRef(0);

  const [faceCount, setFaceCount] = useState(0);
  const [status, setStatus] = useState("");
  const [resultMessage, setResultMessage] = useState("");
  const [recognizedStudents, setRecognizedStudents] = useState<any[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  const API_BASE = "http://127.0.0.1:8000";
  const AUTO_SCAN_INTERVAL = 2500;

  const badgeState =
    status === "OK" ? "ok" : status === "MULTIPLE_FACES" ? "multi" : "wait";

  const badgeLabel =
    faceCount > 0
      ? `${faceCount} Face(s) Detected`
      : "Waiting for Students";

  const bannerState = recognizedStudents.length > 0
    ? "success"
    : resultMessage.toLowerCase().includes("error") ||
      resultMessage.toLowerCase().includes("not")
    ? "error"
    : "neutral";

  const bannerIcon =
    bannerState === "success" ? "✓" : bannerState === "error" ? "✕" : "…";

  const clearRecognizedData = () => {
    setRecognizedStudents([]);
  };

  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play();
          };
        }

        setResultMessage("");
      } catch (err) {
        console.error("Camera error:", err);
        setResultMessage("Could not access camera");
      }
    }

    startCamera();

    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    const i = setInterval(autoScan, 3000);
    return () => clearInterval(i);
  }, []);

  const drawCanvasFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || video.videoWidth === 0) return null;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    canvas.width = 480;
    canvas.height = 360;

    ctx.clearRect(0, 0, 480, 360);
    ctx.drawImage(video, 0, 0, 480, 360);

    return canvas;
  };

  const getCurrentFrameBlob = (): Promise<Blob | null> =>
    new Promise((resolve) => {
      const c = drawCanvasFrame();
      if (!c) return resolve(null);
      c.toBlob((b) => resolve(b), "image/jpeg", 0.55);
    });

  const autoScan = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || video.videoWidth === 0 || isSendingRef.current) {
      return;
    }

    isSendingRef.current = true;

    try {
      const blob = await getCurrentFrameBlob();
      if (!blob) return;

      const fd = new FormData();
      fd.append("file", blob, "frame.jpg");

      const detect = await axios.post(`${API_BASE}/api/debug/detect`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 10000,
      });

      const faces = detect.data.faces || 0;
      const cur = detect.data.status || "";

      setFaceCount(faces);
      setStatus(cur);

      if (cur === "NO_FACE") {
        clearRecognizedData();
        setResultMessage("Waiting for students");
        return;
      }

      const now = Date.now();
      if (now - lastScanTimeRef.current < AUTO_SCAN_INTERVAL) return;

      lastScanTimeRef.current = now;
      setIsScanning(true);

      // FIX 1: was fd.append(...) — must use afd so the correct FormData is sent
      const afd = new FormData();
      afd.append("file", blob, "frame.jpg");

      const att = await axios.post(`${API_BASE}/api/attendance/mark`, afd, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 20000,
      });

      const data = att.data;
      setResultMessage(data.message || "Scan completed");

      if (data.recognized && data.recognized_students) {
        setRecognizedStudents(data.recognized_students);
      } else {
        clearRecognizedData();
      }
    } catch (e: any) {
      console.error(e);
      setResultMessage(e?.response?.data?.message || "System error during scan");
    } finally {
      isSendingRef.current = false;
      setTimeout(() => setIsScanning(false), 1500);
    }
  };

  return (
    <>
      <style>{css}</style>

      <div className="kiosk-root">
        <header className="kiosk-header">
          <div className="kiosk-logo">
            <div className="kiosk-logo-mark">A</div>
            <div className="kiosk-logo-text">
              <h1>ATTENDANCE KIOSK</h1>
              <p>Automated Face Recognition System</p>
            </div>
          </div>
          <LiveClock />
        </header>

        <main className="kiosk-main">
          <div className="camera-panel">
            <div className="camera-title">Live Camera Feed</div>

            <div className="camera-wrap">
              <video ref={videoRef} autoPlay playsInline muted />
              <canvas ref={canvasRef} style={{ display: "none" }} />
              <div className="camera-corner-tr" />
              <div className="camera-corner-bl" />
            </div>

            <div className="status-row">
              <span className={`status-badge ${badgeState}`}>
                <span className="dot" />
                {badgeLabel}
              </span>

              <span className="face-count">
                Faces detected: <strong>{faceCount}</strong>
              </span>

              <span className={`scan-label ${isScanning ? "active" : ""}`}>
                ● Scanning…
              </span>
            </div>
          </div>

          <div className="result-panel">
            <div className="result-title">Recognition Result</div>

            <div className={`student-card ${recognizedStudents.length > 0 ? "recognized" : ""}`}>
              <div className="student-card-top">
                {recognizedStudents.length === 0 ? (
                  <div className="student-empty-msg">
                    Awaiting Identification
                  </div>
                ) : (
                  <>
                    <div className="student-name">
                      {recognizedStudents.length} Student(s) Recognized
                    </div>

                    <div
                      style={{
                        width: "100%",
                        marginTop: 20,
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                      }}
                    >
                      {recognizedStudents.map((student) => (
                        <div
                          key={student.student_id}
                          style={{
                            display: "flex",
                            alignItems: "center", // FIX 2: was alignitems (lowercase 'i')
                            gap: 12,
                            padding: 12,
                            borderRadius: 12,
                            background: "rgba(255,255,255,0.04)",
                          }}
                        >
                          <img
                            src={student.photo_url}
                            alt={student.student_name}
                            style={{
                              width: 50,
                              height: 50,
                              borderRadius: "50%",
                              objectFit: "cover",
                            }}
                          />

                          <div>
                            <div
                              style={{
                                fontWeight: 600,
                                color: "white",
                              }}
                            >
                              {student.student_name}
                            </div>

                            <div
                              style={{
                                color: "#8A97B0",
                                fontSize: 12,
                              }}
                            >
                              {student.student_id}
                            </div>
                          </div>

                          <div
                            style={{
                              marginLeft: "auto",
                              color: "#22C55E",
                              fontWeight: 600,
                            }}
                          >
                            Present ✓
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {resultMessage && (
              <div className={`result-banner ${bannerState}`}>
                <span style={{ fontSize: 18, fontWeight: 700 }}>{bannerIcon}</span>
                {resultMessage}
              </div>
            )}
          </div>
        </main>

        <footer className="kiosk-footer">
          <p>Attendance System </p>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div className="kiosk-footer-dot" />
            <p>System Online</p>
          </div>
        </footer>
      </div>
    </>
  );
}
