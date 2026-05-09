import { useLocation, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "@clerk/clerk-react";
import { userContextObj } from "../contexts/AuthorContext";
import { BsPencil, BsTrash, BsArrowCounterclockwise, BsStars } from "react-icons/bs";
import { BiCommentAdd } from "react-icons/bi";
import { API_URL } from "../config";

const fmt = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "";

function ArticleById() {
  const { state }       = useLocation();
  const navigate        = useNavigate();
  const { getToken }    = useAuth();
  const { currentUser } = useContext(userContextObj);

  const [currentArticle, setCurrentArticle] = useState(state);
  const [commentStatus, setCommentStatus]   = useState("");
  const [actionLoading, setActionLoading]   = useState("");
  const [regenerating, setRegenerating]     = useState(false);
  const { register, handleSubmit, reset }   = useForm();

  if (!currentArticle) {
    return (
      <div style={{ textAlign: "center", marginTop: 100 }}>
        <p style={{ color: "var(--muted)", marginBottom: 20 }}>
          Article not found. Please navigate from the articles list.
        </p>
        <button className="custom-btn" onClick={() => navigate(-1)}>Go Back</button>
      </div>
    );
  }

  const isAuthor  = currentUser?.role === "AUTHOR";
  const isDeleted = currentArticle.isArticleActive === false;

  /* ── regenerate summary (author only) ───────────────── */
  const regenerateSummary = async () => {
    setRegenerating(true);
    try {
      const token = await getToken();
      const res   = await fetch(
        `${API_URL}/author-api/articles/${currentArticle._id}/regenerate-summary`,
        { method: "POST", headers: { Authorization: `Bearer ${token}` } }
      );
      const json = await res.json();
      if (json.message === "summary regenerated") {
        setCurrentArticle((p) => ({ ...p, summary: json.payload.summary }));
      }
    } catch { /* silent */ }
    finally { setRegenerating(false); }
  };

  /* ── add comment ─────────────────────────────────────── */
  const addComment = async (data) => {
    if (!data.comment?.trim()) return;
    try {
      const token = await getToken();
      const res   = await fetch(`${API_URL}/user-api/comment/${currentArticle._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ comment: data.comment }),
      });
      const json = await res.json();
      if (json.message === "comment added") {
        setCurrentArticle(json.payload);
        setCommentStatus("Comment added.");
        reset();
      }
    } catch {
      setCommentStatus("Failed to add comment.");
    }
  };

  /* ── author actions ──────────────────────────────────── */
  const deleteArticle = async () => {
    setActionLoading("delete");
    try {
      const token = await getToken();
      const res   = await fetch(
        `${API_URL}/author-api/articles/${currentArticle._id}/delete`,
        { method: "PUT", headers: { Authorization: `Bearer ${token}` } }
      );
      const json = await res.json();
      if (json.message === "Article deleted")
        setCurrentArticle((p) => ({ ...p, isArticleActive: false }));
    } catch { /* silent */ }
    finally { setActionLoading(""); }
  };

  const restoreArticle = async () => {
    setActionLoading("restore");
    try {
      const token = await getToken();
      const res   = await fetch(
        `${API_URL}/author-api/articles/${currentArticle._id}/restore`,
        { method: "PUT", headers: { Authorization: `Bearer ${token}` } }
      );
      const json = await res.json();
      if (json.message === "Article restored")
        setCurrentArticle((p) => ({ ...p, isArticleActive: true }));
    } catch { /* silent */ }
    finally { setActionLoading(""); }
  };

  /* ── render ──────────────────────────────────────────── */
  return (
    <div className="content-narrow">

      {/* Badges */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <span className="category-badge">{currentArticle.category}</span>
        {isDeleted && (
          <span style={{
            fontSize: "0.7rem", fontWeight: 600, padding: "2px 8px", borderRadius: 4,
            backgroundColor: "rgba(248,81,73,0.1)", color: "var(--danger)",
            border: "1px solid rgba(248,81,73,0.25)", letterSpacing: "0.05em", textTransform: "uppercase",
          }}>
            Deleted
          </span>
        )}
      </div>

      {/* Title */}
      <h1 style={{
        fontSize: "clamp(1.6rem, 4vw, 2.2rem)", fontWeight: 700,
        lineHeight: 1.25, color: "var(--text)", marginBottom: 20,
      }}>
        {currentArticle.title}
      </h1>

      {/* Meta + author actions */}
      <div style={{
        display: "flex", flexWrap: "wrap", alignItems: "center",
        justifyContent: "space-between", gap: 12,
        paddingBottom: 24, borderBottom: "1px solid var(--border)", marginBottom: 28,
      }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
          <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
            Published {fmt(currentArticle.createdAt)}
          </span>
          <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
            Updated {fmt(currentArticle.updatedAt)}
          </span>
        </div>

        {isAuthor && (
          <div style={{ display: "flex", gap: 8 }}>
            {!isDeleted ? (
              <>
                <button
                  className="icon-btn"
                  onClick={() => navigate(
                    `/author-dashboard/edit-article/${currentArticle._id}`,
                    { state: currentArticle }
                  )}
                >
                  <BsPencil /> Edit
                </button>
                <button
                  className="icon-btn icon-btn-danger"
                  onClick={deleteArticle}
                  disabled={actionLoading === "delete"}
                >
                  <BsTrash /> {actionLoading === "delete" ? "Deleting…" : "Delete"}
                </button>
              </>
            ) : (
              <button
                className="icon-btn icon-btn-success"
                onClick={restoreArticle}
                disabled={actionLoading === "restore"}
              >
                <BsArrowCounterclockwise />
                {actionLoading === "restore" ? "Restoring…" : "Restore"}
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Summary block ─────────────────────────────────── */}
      {currentArticle.summary ? (
        <div style={{
          borderLeft: "3px solid var(--accent)",
          background: "rgba(88,166,255,0.05)",
          borderRadius: "0 8px 8px 0",
          padding: "16px 20px",
          marginBottom: 36,
        }}>
          <div style={{
            display: "flex", alignItems: "center",
            justifyContent: "space-between", marginBottom: 10,
          }}>
            <p style={{
              fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.08em",
              textTransform: "uppercase", color: "var(--accent)", margin: 0,
            }}>
              AI Summary
            </p>
            {isAuthor && (
              <button
                onClick={regenerateSummary}
                disabled={regenerating}
                style={{
                  background: "none", border: "none", cursor: "pointer",
                  fontSize: "0.75rem", color: "var(--muted)",
                  fontFamily: "Inter, sans-serif",
                  display: "flex", alignItems: "center", gap: 4,
                  opacity: regenerating ? 0.5 : 1,
                  transition: "color 0.15s",
                }}
                onMouseOver={(e) => !regenerating && (e.currentTarget.style.color = "var(--ai)")}
                onMouseOut={(e)  => (e.currentTarget.style.color = "var(--muted)")}
              >
                <BsStars size={12} />
                {regenerating ? "Regenerating…" : "Regenerate"}
              </button>
            )}
          </div>
          <p style={{ fontSize: "0.92rem", color: "var(--muted)", lineHeight: 1.75, margin: 0 }}>
            {currentArticle.summary}
          </p>
        </div>
      ) : isAuthor ? (
        /* No summary yet — only authors can generate one */
        <div style={{ marginBottom: 36 }}>
          <button
            className="ai-btn"
            onClick={regenerateSummary}
            disabled={regenerating}
          >
            <BsStars />
            {regenerating ? "Generating summary…" : "Generate Summary"}
          </button>
        </div>
      ) : null}

      {/* Article body */}
      <div className="article-body" style={{ whiteSpace: "pre-line", marginBottom: 56 }}>
        {currentArticle.content}
      </div>

      {/* ── Comments ─────────────────────────────────────── */}
      <div style={{ borderTop: "1px solid var(--border)", paddingTop: 36 }}>
        <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text)", marginBottom: 24 }}>
          Comments ({currentArticle.comments?.length ?? 0})
        </h3>

        {(currentArticle.comments?.length ?? 0) === 0 ? (
          <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginBottom: 24 }}>
            No comments yet. Be the first!
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 28 }}>
            {currentArticle.comments.map((c, i) => (
              <CommentCard key={i} comment={c} />
            ))}
          </div>
        )}

        {commentStatus && (
          <p style={{
            fontSize: "0.83rem", marginBottom: 16,
            color: commentStatus.includes("Failed") ? "var(--danger)" : "var(--success)",
          }}>
            {commentStatus}
          </p>
        )}

        {currentUser.role === "USER" && (
          <form
            onSubmit={handleSubmit(addComment)}
            style={{ display: "flex", flexDirection: "column", gap: 12 }}
          >
            <textarea
              {...register("comment", { required: true })}
              className="dark-input"
              style={{ resize: "none" }}
              rows={3}
              placeholder="Write a comment…"
            />
            <div>
              <button type="submit" className="custom-btn">
                Post Comment <BiCommentAdd />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/* ── CommentCard ─────────────────────────────────────────── */
function CommentCard({ comment: c }) {
  const firstName = c.user?.firstName || "";
  const lastName  = c.user?.lastName  || "";
  const name      = [firstName, lastName].filter(Boolean).join(" ") || "User";
  const initials  = name !== "User"
    ? name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)
    : "U";
  const avatar    = c.user?.profileImageUrl;

  return (
    <div className="dark-card" style={{ padding: "14px 18px", display: "flex", gap: 14, alignItems: "flex-start" }}>
      <div style={{ flexShrink: 0 }}>
        {avatar ? (
          <img
            src={avatar}
            alt={name}
            style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover", display: "block" }}
          />
        ) : (
          <div style={{
            width: 36, height: 36, borderRadius: "50%",
            background: "linear-gradient(135deg, var(--accent-dim), var(--accent))",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "0.72rem", fontWeight: 700, color: "#fff",
          }}>
            {initials}
          </div>
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text)", marginBottom: 5 }}>
          {name}
        </p>
        <p style={{ fontSize: "0.875rem", color: "var(--muted)", lineHeight: 1.65 }}>
          {c.comment}
        </p>
      </div>
    </div>
  );
}

export default ArticleById;
