import React, { useState, useEffect } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

function App() {
  const [activeTab, setActiveTab] = useState(
    localStorage.getItem("activeTab") || "upload",
  );
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lang, setLang] = useState("fr");
  const [format, setFormat] = useState("txt");

  const API_BASE = "http://127.0.0.1:8000";

  const handleTabSwitch = (tab) => {
    localStorage.setItem("activeTab", tab);
    window.location.reload();
  };

  const handleRequest = async (endpoint, method = "POST", body = null) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, { method, body });
      if (endpoint.includes("convert")) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `starlight_export.${format}`;
        link.click();
        setResult({ success: true });
      } else {
        const data = await res.json();
        if (data.error) setError(data.error);
        else setResult(data);
      }
    } catch (err) {
      setError(
        "Celestial connection lost. Ensure your Python backend is active.",
      );
    } finally {
      setLoading(false);
    }
  };

  const onFileChange = (e, type) => {
    const files = e.target.files;
    if (!files.length) return;
    const formData = new FormData();
    if (type === "compare") {
      for (let f of files) formData.append("files", f);
      handleRequest("/compare", "POST", formData);
    } else {
      formData.append("file", files[0]);
      const path = {
        upload: "/upload",
        summary: "/summary",
        translate: `/translate?target_lang=${lang}`,
        convert: `/convert?format=${format}`,
      }[type];
      handleRequest(path, "POST", formData);
    }
  };

  const languages = [
    { name: "Hindi", code: "hi" },
    { name: "French", code: "fr" },
    { name: "Italian", code: "it" },
    { name: "Chinese", code: "zh-CN" },
    { name: "Japanese", code: "ja" },
    { name: "German", code: "de" },
    { name: "Arabic", code: "ar" },
    { name: "Korean", code: "ko" },
  ];

  return (
    <div className="starry-sky">
      <style>{`
        .starry-sky {
          background: radial-gradient(circle at center, #1B2735 0%, #090A0F 100%);
          min-height: 100vh; position: relative; color: #E2E8F0; padding: 2rem; overflow: hidden; font-family: 'Inter', sans-serif;
        }
        .stars-container { position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; }
        @keyframes twinkle { 0%, 100% { opacity: 0.3; transform: scale(1); } 50% { opacity: 0.8; transform: scale(1.1); } }
        .star { position: absolute; background: white; border-radius: 50%; animation: twinkle var(--duration) infinite ease-in-out; }
        @keyframes shoot {
          0% { transform: translateX(0) translateY(0) rotate(-45deg); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateX(-1400px) translateY(1400px) rotate(-45deg); opacity: 0; }
        }
        .shooting-star {
          position: absolute; width: 220px; height: 1px;
          background: linear-gradient(90deg, rgba(255,255,255,0.9), transparent);
          animation: shoot var(--speed) infinite cubic-bezier(0.4, 0, 0.2, 1);
          opacity: 0; filter: blur(0.5px) drop-shadow(0 0 3px white);
        }
        .glass-panel {
          position: relative; z-index: 5; max-width: 850px; margin: 0 auto;
          background: rgba(255, 255, 255, 0.04); backdrop-filter: blur(15px);
          border: 1px solid rgba(255, 255, 255, 0.1); padding: 3rem; border-radius: 15px;
        }
        .luxury-btn {
          background: transparent; border: 1px solid rgba(255, 255, 255, 0.2); color: white;
          padding: 12px 24px; cursor: pointer; letter-spacing: 2px; transition: 0.5s; text-transform: uppercase; font-size: 0.75rem;
        }
        .luxury-btn.active { border-color: #fff; background: rgba(255, 255, 255, 0.08); box-shadow: 0 0 20px rgba(255, 255, 255, 0.2); }
        select { background: rgba(255,255,255,0.1); color: white; border: 1px solid rgba(255,255,255,0.3); padding: 8px; border-radius: 5px; }
        select option { background: #1B2735; color: white; }
      `}</style>

      <div className="stars-container">
        {[...Array(70)].map((_, i) => (
          <div
            key={i}
            className="star"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              width: `${1 + Math.random() * 1.5}px`,
              height: `${1 + Math.random() * 1.5}px`,
              "--duration": `${3 + Math.random() * 4}s`,
            }}
          />
        ))}
        <div
          className="shooting-star"
          style={{ top: "0%", right: "10%", "--speed": "5s" }}
        ></div>
        <div
          className="shooting-star"
          style={{
            top: "20%",
            right: "40%",
            "--speed": "8s",
            animationDelay: "3s",
          }}
        ></div>
        <div
          className="shooting-star"
          style={{
            top: "50%",
            right: "5%",
            "--speed": "6s",
            animationDelay: "6s",
          }}
        ></div>
      </div>

      <header
        style={{
          textAlign: "center",
          marginBottom: "3rem",
          position: "relative",
          zIndex: 10,
        }}
      >
        <h1
          style={{
            letterSpacing: "12px",
            fontWeight: "200",
            textTransform: "uppercase",
          }}
        >
          Starlight Analyzer
        </h1>
      </header>

      <nav
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "15px",
          marginBottom: "3rem",
        }}
      >
        {["upload", "compare", "translate", "convert", "summary"].map((tab) => (
          <button
            key={tab}
            className={`luxury-btn ${activeTab === tab ? "active" : ""}`}
            onClick={() => handleTabSwitch(tab)}
          >
            {tab}
          </button>
        ))}
      </nav>

      <main className="glass-panel">
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "20px",
            marginBottom: "20px",
          }}
        >
          {activeTab === "translate" && (
            <select value={lang} onChange={(e) => setLang(e.target.value)}>
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name}
                </option>
              ))}
            </select>
          )}
          {activeTab === "convert" && (
            <div style={{ display: "flex", gap: "10px" }}>
              {["txt", "docx"].map((f) => (
                <button
                  key={f}
                  className={`luxury-btn ${format === f ? "active" : ""}`}
                  style={{ padding: "5px 15px" }}
                  onClick={() => setFormat(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <div
            style={{
              padding: "40px",
              border: "1px dashed rgba(255,255,255,0.2)",
              borderRadius: "8px",
            }}
          >
            <input
              type="file"
              multiple={activeTab === "compare"}
              onChange={(e) => onFileChange(e, activeTab)}
              style={{ color: "#fff" }}
            />
          </div>
        </div>

        {loading && (
          <p
            style={{ textAlign: "center", letterSpacing: "5px", opacity: 0.6 }}
          >
            TRANSCRIBING THE STARS...
          </p>
        )}
        {error && (
          <p style={{ color: "#ff6b6b", textAlign: "center" }}>{error}</p>
        )}

        {result && (
          <div style={{ marginTop: "2rem" }}>
            {activeTab === "upload" && result.keywords && (
              <Bar
                data={{
                  labels: Object.keys(result.keywords),
                  datasets: [
                    {
                      label: "Frequency",
                      data: Object.values(result.keywords),
                      backgroundColor: "rgba(255,255,255,0.7)",
                    },
                  ],
                }}
                options={{
                  scales: {
                    x: { ticks: { color: "#fff" } },
                    y: { ticks: { color: "#fff" } },
                  },
                }}
              />
            )}
            {activeTab === "summary" && result.summary_points && (
              <div>
                <h2
                  style={{
                    textAlign: "center",
                    marginBottom: "30px",
                    letterSpacing: "2px",
                    fontWeight: "300",
                    color: "#FFF",
                    textTransform: "uppercase",
                  }}
                >
                  {result.auto_title}
                </h2>
                <ul style={{ listStyle: "none", padding: 0 }}>
                  {result.summary_points.map((p, i) => (
                    <li
                      key={i}
                      style={{
                        marginBottom: "15px",
                        borderLeft: "2px solid rgba(255,255,255,0.3)",
                        paddingLeft: "15px",
                        fontSize: "0.85rem",
                        lineHeight: "1.5",
                      }}
                    >
                      • {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {activeTab === "compare" && (
              <div style={{ textAlign: "center" }}>
                <h1 style={{ fontSize: "5rem", fontWeight: "100" }}>
                  {(result.similarity_score * 100).toFixed(1)}%
                </h1>
                <p>CORRELATION INDEX</p>
              </div>
            )}
            {activeTab === "translate" && (
              <div
                style={{
                  whiteSpace: "pre-wrap",
                  background: "rgba(0,0,0,0.2)",
                  padding: "20px",
                  borderRadius: "8px",
                }}
              >
                {result.translated_text}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
