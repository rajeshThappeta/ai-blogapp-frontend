import { useContext, useState, useEffect } from "react";
import { userContextObj } from "../contexts/AuthorContext";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import { BsArrowRightCircle } from "react-icons/bs";
import { FcClock } from "react-icons/fc";
import { API_URL } from "../config";

const fmt = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "";

function AllArticles() {
  const { currentUser } = useContext(userContextObj);
  const navigate = useNavigate();
  const { getToken } = useAuth();

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const res = await fetch(`${API_URL}/user-api/articles`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch articles");
      const data = await res.json();
      setArticles(data.payload ?? []);
      setErr("");
    } catch {
      setErr("Unable to load articles. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!currentUser?.email) return;
    fetchArticles();
  }, [currentUser?.email]);

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", marginTop: 80 }}>
        <span style={{ display: "inline-block", width: 32, height: 32, border: "3px solid var(--accent)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
      </div>
    );
  }

  return (
    <div>
      {err && <p style={{ color: "var(--danger)", marginBottom: 16, fontSize: "0.875rem" }}>{err}</p>}

      {!err && articles.length === 0 && (
        <p style={{ color: "var(--muted)", textAlign: "center", marginTop: 80 }}>No articles published yet.</p>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 24 }}>
        {articles.map((article) => (
          <div key={article._id} className="dark-card" style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "24px 24px 20px", flex: 1, display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <span className="category-badge">{article.category}</span>
                <span style={{ fontSize: "0.75rem", color: "var(--muted)" }}>
                  {article.author?.firstName} {article.author?.lastName}
                </span>
              </div>

              <h3 style={{ fontSize: "0.95rem", fontWeight: 600, lineHeight: 1.45, marginBottom: 10, color: "var(--text)" }}>
                {article.title}
              </h3>

              <p style={{ fontSize: "0.83rem", color: "var(--muted)", lineHeight: 1.65, flex: 1, marginBottom: 20 }}>
                {article.summary || article.content?.substring(0, 115)}…
              </p>

              <div>
                <button className="custom-btn" onClick={() => navigate(`../${article._id}`, { state: article })}>
                  Read More <BsArrowRightCircle />
                </button>
              </div>
            </div>

            <div style={{ padding: "10px 24px", borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8 }}>
              <FcClock />
              <span style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{fmt(article.updatedAt)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AllArticles;
