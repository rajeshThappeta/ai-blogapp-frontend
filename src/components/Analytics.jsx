import { useContext, useState, useEffect } from "react";
import { userContextObj } from "../contexts/AuthorContext";
import { useAuth } from "@clerk/clerk-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { API_URL } from "../config";

const TICK = { fill: "#8b949e", fontSize: 12, fontFamily: "Inter, sans-serif" };
const TOOLTIP_STYLE = {
  backgroundColor: "#21262d",
  border: "1px solid #30363d",
  borderRadius: 8,
  color: "#e6edf3",
  fontFamily: "Inter, sans-serif",
  fontSize: 13,
};

function Analytics() {
  const { currentUser } = useContext(userContextObj);
  const { getToken } = useAuth();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr]         = useState("");

  useEffect(() => {
    if (!currentUser?.email) return;
    (async () => {
      try {
        setLoading(true);
        const token = await getToken();
        const res  = await fetch(`${API_URL}/author-api/analytics`, { headers: { Authorization: `Bearer ${token}` } });
        const json = await res.json();
        if (json.message === "analytics") setData(json.payload);
        else setErr(json.message || "Failed to load analytics");
      } catch {
        setErr("Failed to load analytics.");
      } finally {
        setLoading(false);
      }
    })();
  }, [currentUser?.email]);

  if (loading) return <Spinner />;
  if (err)     return <p style={{ color: "var(--danger)", marginTop: 24, fontSize: "0.9rem" }}>{err}</p>;
  if (!data)   return null;

  const { stats, byCategory } = data;
  const chartData = byCategory.map((c) => ({ category: c._id, articles: c.count }));

  const cards = [
    { label: "Total Articles",          value: stats.totalArticles ?? 0 },
    { label: "Total Comments",          value: stats.totalComments ?? 0 },
    { label: "Avg Comments / Article",  value: (stats.avgComments ?? 0).toFixed(1) },
  ];

  return (
    <div>
      <h2 style={{ fontSize: "1.2rem", fontWeight: 600, color: "var(--text)", marginBottom: 28 }}>
        Your Analytics
      </h2>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
        {cards.map((c) => (
          <div key={c.label} className="dark-card" style={{ padding: "24px 28px" }}>
            <p style={{ fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase", color: "var(--muted)", marginBottom: 10 }}>
              {c.label}
            </p>
            <p style={{ fontSize: "2.4rem", fontWeight: 700, color: "var(--accent)", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
              {c.value}
            </p>
          </div>
        ))}
      </div>

      {/* Chart */}
      {chartData.length > 0 ? (
        <div className="dark-card" style={{ padding: "24px 28px" }}>
          <p style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text)", marginBottom: 20 }}>
            Articles by Category
          </p>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
              <XAxis dataKey="category" tick={TICK} />
              <YAxis allowDecimals={false} tick={TICK} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "rgba(88,166,255,0.05)" }} />
              <Bar dataKey="articles" fill="#58a6ff" radius={[5, 5, 0, 0]} maxBarSize={56} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p style={{ fontSize: "0.85rem", color: "var(--muted)" }}>No category data yet — publish some articles first.</p>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", marginTop: 80 }}>
      <span style={{ display: "inline-block", width: 32, height: 32, border: "3px solid var(--accent)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
    </div>
  );
}

export default Analytics;
