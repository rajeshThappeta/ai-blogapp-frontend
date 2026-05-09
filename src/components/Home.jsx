import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { SignedOut, SignInButton, useAuth } from "@clerk/clerk-react";
import { userContextObj } from "../contexts/AuthorContext";

const features = [
  { icon: "✍️", title: "Write Articles", desc: "Rich text editor with category organisation and AI-powered drafting." },
  { icon: "✨", title: "AI Assist",      desc: "Improve your drafts in seconds with Groq-powered streaming suggestions." },
  { icon: "💬", title: "Comments",      desc: "Readers engage with your articles through a threaded comment system." },
];

function Home() {
  const { currentUser } = useContext(userContextObj);
  const { isLoaded, isSignedIn } = useAuth();

  // Clerk still resolving — show nothing to avoid flash
  if (!isLoaded) return null;

  // Signed in with a cached role — redirect immediately
  if (isSignedIn && currentUser?.role === "USER")   return <Navigate to="/user-dashboard"   replace />;
  if (isSignedIn && currentUser?.role === "AUTHOR") return <Navigate to="/author-dashboard" replace />;

  // Signed in but Header hasn't finished the profile check yet — show nothing
  if (isSignedIn) return null;

  return (
    <div style={{ textAlign: "center", paddingTop: 60 }}>
      <span className="category-badge" style={{ marginBottom: 28, display: "inline-block" }}>
        AI-Powered Publishing
      </span>

      <h1
        style={{
          fontFamily: "Oswald, sans-serif",
          fontSize: "clamp(3rem, 8vw, 5.5rem)",
          fontWeight: 600,
          letterSpacing: "0.04em",
          color: "var(--text)",
          marginBottom: 20,
          lineHeight: 1,
        }}
      >
        BLOG<span style={{ color: "var(--accent)" }}>APP</span>
      </h1>

      <p
        style={{
          fontSize: "1.05rem",
          color: "var(--muted)",
          maxWidth: 460,
          margin: "0 auto 36px",
          lineHeight: 1.7,
        }}
      >
        Write, publish and improve your articles with AI assistance.
        A platform for authors who mean business.
      </p>

      <SignedOut>
        <SignInButton mode="modal">
          <button
            style={{
              background: "linear-gradient(135deg, var(--accent-dim) 0%, var(--accent) 100%)",
              border: "none",
              borderRadius: 8,
              color: "#fff",
              cursor: "pointer",
              fontSize: "0.95rem",
              fontWeight: 600,
              padding: "12px 36px",
              letterSpacing: "0.02em",
              transition: "opacity 0.15s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.opacity = "0.85")}
            onMouseOut={(e)  => (e.currentTarget.style.opacity = "1")}
          >
            Get Started
          </button>
        </SignInButton>
      </SignedOut>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 20,
          maxWidth: 760,
          margin: "72px auto 0",
          textAlign: "left",
        }}
      >
        {features.map((f) => (
          <div key={f.title} className="dark-card" style={{ padding: 24 }}>
            <div style={{ fontSize: "1.6rem", marginBottom: 14 }}>{f.icon}</div>
            <h3 style={{ fontSize: "0.95rem", fontWeight: 600, marginBottom: 8, color: "var(--text)" }}>{f.title}</h3>
            <p style={{ fontSize: "0.82rem", color: "var(--muted)", lineHeight: 1.65 }}>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Home;
