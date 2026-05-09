import { useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import { BsStars } from "react-icons/bs";
import { API_URL } from "../config";

function AIAssistPanel({ content, onAccept }) {
  const { getToken } = useAuth();
  const [suggestion, setSuggestion] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [showPanel, setShowPanel] = useState(false);
  const [err, setErr] = useState("");

  const improve = async () => {
    if (!content?.trim()) return;
    setSuggestion("");
    setErr("");
    setIsStreaming(true);
    setShowPanel(true);

    try {
      const token = await getToken();
      const response = await fetch(`${API_URL}/author-api/ai/improve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) throw new Error("AI request failed");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const lines = decoder.decode(value).split("\n").filter(Boolean);
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const { text } = JSON.parse(line.slice(6));
              setSuggestion((prev) => prev + text);
            } catch {
              // malformed chunk — skip
            }
          }
        }
      }
    } catch {
      setErr("AI improvement failed. Check your GROQ_API_KEY and try again.");
    } finally {
      setIsStreaming(false);
    }
  };

  const dismiss = () => {
    setShowPanel(false);
    setSuggestion("");
    setErr("");
  };

  return (
    <div className="mt-4">
      <button
        type="button"
        className="ai-btn"
        onClick={improve}
        disabled={!content?.trim() || isStreaming}
      >
        <BsStars />
        {isStreaming ? "Improving..." : "Improve with AI"}
      </button>

      {showPanel && (
        <div className="ai-panel">
          <div className="flex items-center justify-between mb-3">
            <span className="text-ai font-semibold flex items-center gap-2 text-sm">
              <BsStars /> AI Suggestion
            </span>
            <button
              type="button"
              onClick={dismiss}
              className="text-muted hover:text-primary text-sm cursor-pointer transition-colors"
            >
              ✕ Dismiss
            </button>
          </div>

          {isStreaming && !suggestion && (
            <div className="flex items-center gap-2 text-muted text-sm mb-3">
              <span className="inline-block w-4 h-4 border-2 border-ai border-t-transparent rounded-full animate-spin" />
              Generating...
            </div>
          )}

          {err && <p className="text-danger text-sm mb-3">{err}</p>}

          {suggestion && (
            <>
              <div
                className="text-primary text-sm leading-relaxed whitespace-pre-wrap max-h-72 overflow-y-auto rounded-lg p-4 mb-4"
                style={{ backgroundColor: "var(--bg)", border: "1px solid var(--border)" }}
              >
                {suggestion}
                {isStreaming && (
                  <span className="inline-block w-0.5 h-4 bg-ai ml-0.5 animate-pulse align-middle" />
                )}
              </div>

              {!isStreaming && (
                <div className="flex gap-3">
                  <button
                    type="button"
                    className="custom-btn"
                    onClick={() => { onAccept(suggestion); dismiss(); }}
                  >
                    Use This
                  </button>
                  <button
                    type="button"
                    onClick={improve}
                    className="text-muted hover:text-accent text-sm cursor-pointer transition-colors"
                  >
                    Regenerate
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default AIAssistPanel;
