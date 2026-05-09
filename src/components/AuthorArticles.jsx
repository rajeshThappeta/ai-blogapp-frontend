import { useContext, useState, useEffect } from "react";
import { userContextObj } from "../contexts/AuthorContext";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import { BsArrowRightCircle, BsArrowCounterclockwise } from "react-icons/bs";
import { API_URL } from "../config";

const fmt = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "";

function AuthorArticles() {
  const { currentUser } = useContext(userContextObj);
  const navigate = useNavigate();
  const { getToken } = useAuth();

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [restoringId, setRestoringId] = useState(null);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      setErr("");
      const token = await getToken();
      const res = await fetch(`${API_URL}/author-api/articles`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setArticles(data.payload ?? []);
    } catch {
      setErr("Failed to load your articles.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!currentUser?.email) return;
    fetchArticles();
  }, [currentUser?.email]);

  const restoreArticle = async (articleId) => {
    setRestoringId(articleId);
    try {
      const token = await getToken();
      const res = await fetch(
        `${API_URL}/author-api/articles/${articleId}/restore`,
        { method: "PUT", headers: { Authorization: `Bearer ${token}` } }
      );
      const json = await res.json();
      if (json.message === "Article restored") {
        setArticles((prev) =>
          prev.map((a) => (a._id === articleId ? { ...a, isArticleActive: true } : a))
        );
      }
    } catch { /* silent */ }
    finally { setRestoringId(null); }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", marginTop: "80px" }}>
        <span
          style={{
            display: "inline-block",
            width: 32,
            height: 32,
            border: "3px solid var(--accent)",
            borderTopColor: "transparent",
            borderRadius: "50%",
            animation: "spin 0.7s linear infinite",
          }}
        />
      </div>
    );
  }

  if (err) {
    return <p style={{ color: "var(--danger)", marginTop: 24, fontSize: "0.9rem" }}>{err}</p>;
  }

  const active  = articles.filter((a) => a.isArticleActive !== false);
  const deleted = articles.filter((a) => a.isArticleActive === false);

  if (articles.length === 0) {
    return (
      <div style={{ textAlign: "center", marginTop: 100 }}>
        <p style={{ color: "var(--muted)", marginBottom: 24 }}>You haven't published any articles yet.</p>
        <button className="custom-btn" onClick={() => navigate("../article")}>
          Write your first article
        </button>
      </div>
    );
  }

  return (
    <div>
      {active.length > 0 && (
        <section style={{ marginBottom: 56 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 24 }}>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--text)" }}>Published</h2>
            <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
              {active.length} article{active.length !== 1 ? "s" : ""}
            </span>
          </div>
          <div style={gridStyle}>
            {active.map((a) => (
              <ArticleCard key={a._id} article={a} onClick={() => navigate(`../${a._id}`, { state: a })} />
            ))}
          </div>
        </section>
      )}

      {deleted.length > 0 && (
        <section>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 24 }}>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--muted)" }}>Deleted</h2>
            <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
              {deleted.length} article{deleted.length !== 1 ? "s" : ""}
            </span>
          </div>
          <div style={gridStyle}>
            {deleted.map((a) => (
              <ArticleCard
                key={a._id}
                article={a}
                deleted
                restoring={restoringId === a._id}
                onRestore={() => restoreArticle(a._id)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
  gap: 24,
};

function ArticleCard({ article, deleted, onClick, onRestore, restoring }) {
  return (
    <div
      className="dark-card"
      style={{
        display: "flex",
        flexDirection: "column",
        opacity: deleted ? 0.6 : 1,
      }}
    >
      <div style={{ padding: "24px 24px 20px", flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Badge row */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <span className="category-badge">{article.category}</span>
          {deleted && (
            <span
              style={{
                fontSize: "0.7rem",
                fontWeight: 600,
                padding: "2px 8px",
                borderRadius: 4,
                backgroundColor: "rgba(248,81,73,0.1)",
                color: "var(--danger)",
                border: "1px solid rgba(248,81,73,0.25)",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
              }}
            >
              Deleted
            </span>
          )}
        </div>

        {/* Title */}
        <h3
          style={{
            fontSize: "0.95rem",
            fontWeight: 600,
            color: "var(--text)",
            lineHeight: 1.45,
            marginBottom: 10,
          }}
        >
          {article.title}
        </h3>

        {/* Summary / preview */}
        <p
          style={{
            fontSize: "0.83rem",
            color: "var(--muted)",
            lineHeight: 1.65,
            flex: 1,
            marginBottom: 20,
          }}
        >
          {article.summary || article.content?.substring(0, 110)}…
        </p>

        <div>
          {!deleted ? (
            <button className="custom-btn" onClick={onClick}>
              Read <BsArrowRightCircle />
            </button>
          ) : (
            <button
              className="icon-btn icon-btn-success"
              onClick={onRestore}
              disabled={restoring}
            >
              <BsArrowCounterclockwise />
              {restoring ? "Restoring…" : "Restore"}
            </button>
          )}
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          padding: "10px 24px",
          borderTop: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{fmt(article.updatedAt)}</span>
      </div>
    </div>
  );
}

export default AuthorArticles;
