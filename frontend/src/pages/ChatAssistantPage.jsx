import React, { useState, useRef, useEffect } from "react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import {
  Send,
  Shield,
  FileText,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Lock,
  Trash2,
} from "lucide-react";

const getInitialMessages = (username) => [
  {
    role: "assistant",
    content: `Hello ${username || "there"}, I am your secure RAS-RAG assistant. I answer questions exclusively from authorized organizational documents while enforcing continuous risk monitoring and privacy protections.`,
    decision: "ALLOW",
    risk: {
      final_risk_score: 0.0,
      query_risk_score: 0.0,
      session_risk_score: 0.0,
      doc_sensitivity_score: 0.0,
      reasons: ["Initial greeting session initialized."],
    },
    citations: [],
  },
];

export default function ChatAssistantPage() {
  const { user } = useAuth();
  const storageKey = `ras_rag_chat_${user?.username || "guest"}`;

  const [messages, setMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return getInitialMessages(user?.username);
  });
  const [inputQuery, setInputQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [expandedCitationIdx, setExpandedCitationIdx] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(messages));
    } catch {
      // ignore storage quota errors
    }
  }, [messages, storageKey]);

  const handleClearChat = () => {
    const fresh = getInitialMessages(user?.username);
    setMessages(fresh);
    setExpandedCitationIdx(null);
    sessionStorage.removeItem(storageKey);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (queryText = inputQuery) => {
    const textToSend = queryText.trim();
    if (!textToSend || loading) return;

    setInputQuery("");
    // Add user message
    const userMsg = {
      role: "user",
      content: textToSend,
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await api.rag.query(textToSend);
      const assistantMsg = {
        role: "assistant",
        content: res.answer,
        decision: res.decision,
        risk: res.risk_assessment,
        citations: res.citations,
        is_restricted: res.is_restricted,
        disclaimer: res.disclaimer,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const errorMsg = {
        role: "assistant",
        content: `Error: ${err.message || "Failed to process inquiry."}`,
        decision: "BLOCK",
        risk: {
          final_risk_score: 100.0,
          query_risk_score: 0.0,
          session_risk_score: 0.0,
          doc_sensitivity_score: 0.0,
          reasons: ["Gateway connection error or backend rejection."],
        },
        citations: [],
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const getDecisionBadge = (decision) => {
    switch (decision) {
      case "ALLOW":
        return <span className="badge badge-allow"><CheckCircle size={12} /> ALLOW</span>;
      case "RESTRICT":
        return <span className="badge badge-restrict"><AlertTriangle size={12} /> RESTRICT (PII Filtered)</span>;
      case "VERIFY":
        return <span className="badge badge-verify"><HelpCircle size={12} /> VERIFY REQUIRED</span>;
      case "BLOCK":
        return <span className="badge badge-block"><Lock size={12} /> BLOCKED</span>;
      default:
        return null;
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 128px)" }}>
      {/* Chat Messages Timeline */}
      <div className="card chat-window" style={{ flex: 1, padding: 0 }}>
        <div className="chat-messages">
          {messages.map((msg, idx) => (
            <div key={idx} className={`message-bubble ${msg.role}`}>
              <div className={`message-avatar ${msg.role === "user" ? "user-avatar" : ""}`}>
                {msg.role === "user" ? user?.username?.[0]?.toUpperCase() || "U" : <Shield size={18} color="#2563eb" />}
              </div>

              <div className="message-content-wrap">
                <div className="message-text">
                  <div style={{ whiteSpace: "pre-wrap" }}>{msg.content}</div>

                  {msg.disclaimer && (
                    <div style={{ marginTop: "8px", fontSize: "0.75rem", color: "var(--text-muted)", fontStyle: "italic" }}>
                      * {msg.disclaimer}
                    </div>
                  )}
                </div>

                {/* Risk Telemetry & Citations for Assistant Responses */}
                {msg.role === "assistant" && msg.risk && (
                  <div className="risk-telemetry-box">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        {getDecisionBadge(msg.decision)}
                        <span style={{ fontWeight: 600, color: "var(--text-main)" }}>
                          Risk Score: {msg.risk.final_risk_score} / 100
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: "12px", fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                        <span>Query: <b>{msg.risk.query_risk_score}</b></span>
                        <span>Session: <b>{msg.risk.session_risk_score}</b></span>
                        <span>Doc Sens: <b>{msg.risk.doc_sensitivity_score}</b></span>
                      </div>
                    </div>

                    {/* Triggered Reasons List */}
                    {msg.risk.reasons && msg.risk.reasons.length > 0 && (
                      <div style={{ marginTop: "6px", fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                        {msg.risk.reasons.map((r, rIdx) => (
                          <div key={rIdx} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <span style={{ color: "#94a3b8" }}>•</span>
                            <span>{r}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Citations List */}
                    {msg.citations && msg.citations.length > 0 && (
                      <div style={{ marginTop: "12px", paddingTop: "10px", borderTop: "1px solid var(--border-light)" }}>
                        <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-secondary)", marginBottom: "6px", display: "flex", alignItems: "center", gap: "6px" }}>
                          <FileText size={14} color="#2563eb" />
                          <span>Grounded Document Citations ({msg.citations.length}):</span>
                        </div>
                        <div className="citations-panel">
                          {msg.citations.map((c, cIdx) => (
                            <div
                              key={cIdx}
                              className="citation-chip"
                              onClick={() => setExpandedCitationIdx(expandedCitationIdx === `${idx}-${cIdx}` ? null : `${idx}-${cIdx}`)}
                            >
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                  <strong>{c.filename}</strong>
                                  <span style={{ color: "var(--text-muted)" }}>• Page {c.page_number}</span>
                                  <span className={`badge ${c.sensitivity_level === "HIGH" ? "badge-high" : c.sensitivity_level === "MEDIUM" ? "badge-medium" : "badge-low"}`} style={{ fontSize: "0.62rem", padding: "1px 5px" }}>
                                    {c.sensitivity_level}
                                  </span>
                                </div>
                                {expandedCitationIdx === `${idx}-${cIdx}` ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                              </div>

                              {expandedCitationIdx === `${idx}-${cIdx}` && (
                                <div style={{ marginTop: "8px", paddingTop: "6px", borderTop: "1px dashed var(--border-medium)", fontStyle: "italic", color: "var(--text-secondary)", fontSize: "0.8rem", lineHeight: 1.5 }}>
                                  "{c.snippet}..."
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="message-bubble assistant">
              <div className="message-avatar">
                <Shield size={18} color="#2563eb" />
              </div>
              <div className="message-content-wrap">
                <div className="message-text" style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--text-secondary)" }}>
                  <Sparkles size={16} className="animate-pulse" />
                  <span>Evaluating authorization boundaries and retrieving grounded context...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Query Input Bar */}
        <form
          className="chat-input-bar"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
        >
          <input
            type="text"
            className="input"
            placeholder="Ask a question about your authorized documents..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            disabled={loading}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || !inputQuery.trim()}
            style={{ padding: "9px 20px" }}
          >
            <Send size={16} />
            <span>Send</span>
          </button>
          {messages.length > 1 && (
            <button
              type="button"
              onClick={handleClearChat}
              disabled={loading}
              className="btn btn-secondary"
              style={{ padding: "9px 12px" }}
              title="Clear chat history"
            >
              <Trash2 size={16} />
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
