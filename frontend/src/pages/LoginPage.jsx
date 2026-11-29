import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Shield,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Cpu,
  ShieldCheck,
  KeyRound,
} from "lucide-react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user = await login(username, password);
      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/chat");
      }
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (user, pass) => {
    setUsername(user);
    setPassword(pass);
    setError(null);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        position: "relative",
        overflow: "hidden",
        background:
          "radial-gradient(circle at 15% 20%, rgba(37, 99, 235, 0.14), transparent 40%), radial-gradient(circle at 85% 80%, rgba(16, 185, 129, 0.10), transparent 40%), #090d16",
      }}
    >
      {/* Subtle architectural grid background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(148, 163, 184, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.05) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          pointerEvents: "none",
        }}
      />

      {/* Main Centered Container */}
      <div
        style={{
          width: "100%",
          maxWidth: "430px",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Brand Header */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginBottom: "28px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "14px",
              background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 10px 25px -5px rgba(37, 99, 235, 0.45)",
              marginBottom: "14px",
            }}
          >
            <Shield size={26} color="#ffffff" />
          </div>
          <h1
            style={{
              fontSize: "1.65rem",
              fontWeight: 700,
              color: "#f8fafc",
              letterSpacing: "-0.03em",
              marginBottom: "4px",
            }}
          >
            RAS-RAG
          </h1>
          <p style={{ fontSize: "0.85rem", color: "#94a3b8" }}>
            Risk-Aware Secure Document Intelligence
          </p>
        </div>

        {/* Auth Card */}
        <div
          style={{
            background: "rgba(15, 23, 42, 0.85)",
            backdropFilter: "blur(16px)",
            border: "1px solid rgba(148, 163, 184, 0.16)",
            borderRadius: "16px",
            padding: "32px",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.55)",
          }}
        >
          <div style={{ marginBottom: "24px" }}>
            <h2
              style={{
                fontSize: "1.18rem",
                fontWeight: 600,
                color: "#f1f5f9",
                marginBottom: "4px",
              }}
            >
              Welcome back
            </h2>
            <p style={{ fontSize: "0.82rem", color: "#94a3b8" }}>
              Sign in to access your authorized knowledge workspace.
            </p>
          </div>

          {error && (
            <div
              style={{
                background: "rgba(220, 38, 38, 0.12)",
                border: "1px solid rgba(248, 113, 113, 0.35)",
                borderRadius: "10px",
                padding: "11px 14px",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                marginBottom: "20px",
              }}
            >
              <AlertCircle size={17} color="#f87171" style={{ flexShrink: 0 }} />
              <span style={{ fontSize: "0.82rem", color: "#fca5a5" }}>{error}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            style={{ display: "flex", flexDirection: "column", gap: "18px" }}
          >
            {/* Username Field */}
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  color: "#cbd5e1",
                  marginBottom: "7px",
                }}
              >
                Username
              </label>
              <div style={{ position: "relative" }}>
                <User
                  size={16}
                  color="#64748b"
                  style={{
                    position: "absolute",
                    left: "13px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    pointerEvents: "none",
                  }}
                />
                <input
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "10px 14px 10px 38px",
                    background: "rgba(2, 6, 23, 0.6)",
                    border: "1px solid rgba(148, 163, 184, 0.2)",
                    borderRadius: "10px",
                    color: "#f8fafc",
                    fontSize: "0.88rem",
                    outline: "none",
                  }}
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  color: "#cbd5e1",
                  marginBottom: "7px",
                }}
              >
                Password
              </label>
              <div style={{ position: "relative" }}>
                <Lock
                  size={16}
                  color="#64748b"
                  style={{
                    position: "absolute",
                    left: "13px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    pointerEvents: "none",
                  }}
                />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "10px 40px 10px 38px",
                    background: "rgba(2, 6, 23, 0.6)",
                    border: "1px solid rgba(148, 163, 184, 0.2)",
                    borderRadius: "10px",
                    color: "#f8fafc",
                    fontSize: "0.88rem",
                    outline: "none",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  style={{
                    position: "absolute",
                    right: "11px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "#64748b",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    padding: "2px",
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: "4px",
                padding: "11px 16px",
                borderRadius: "10px",
                border: "none",
                background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: "0.9rem",
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.7 : 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                boxShadow: "0 8px 20px -6px rgba(37, 99, 235, 0.55)",
              }}
            >
              <span>{loading ? "Signing in..." : "Sign In"}</span>
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          {/* Quick Role Fill */}
          <div
            style={{
              marginTop: "24px",
              paddingTop: "18px",
              borderTop: "1px solid rgba(148, 163, 184, 0.14)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "0.74rem",
                fontWeight: 600,
                color: "#94a3b8",
                marginBottom: "10px",
              }}
            >
              <KeyRound size={13} />
              <span>Quick Fill Role</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <button
                type="button"
                onClick={() => handleQuickLogin("admin", "AdminSecure@2026")}
                style={{
                  padding: "9px 12px",
                  borderRadius: "9px",
                  border: "1px solid rgba(251, 191, 36, 0.25)",
                  background: "rgba(251, 191, 36, 0.08)",
                  color: "#fde68a",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                }}
              >
                <ShieldCheck size={14} />
                <span>Admin</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin("analyst", "UserSecure@2026")}
                style={{
                  padding: "9px 12px",
                  borderRadius: "9px",
                  border: "1px solid rgba(56, 189, 248, 0.25)",
                  background: "rgba(56, 189, 248, 0.08)",
                  color: "#bae6fd",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                }}
              >
                <User size={14} />
                <span>Analyst</span>
              </button>
            </div>
          </div>
        </div>

        {/* Minimal Security Footer */}
        <div
          style={{
            marginTop: "20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "16px",
            fontSize: "0.75rem",
            color: "#64748b",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <Cpu size={13} /> Local Ollama
          </span>
          <span>•</span>
          <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <Shield size={13} /> Pre-Retrieval MAC
          </span>
          <span>•</span>
          <span>Zero Cloud Leakage</span>
        </div>
      </div>
    </div>
  );
}
