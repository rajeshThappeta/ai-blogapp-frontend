import { useForm } from "react-hook-form";
import { useAuth, useUser } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { userContextObj } from "../contexts/AuthorContext";
import { API_URL } from "../config";

const roles = [
  { value: "USER",   label: "Reader", desc: "Browse articles and leave comments." },
  { value: "AUTHOR", label: "Author", desc: "Write and publish articles with AI assistance." },
];

function RoleSelection() {
  const { getToken } = useAuth();
  const { isLoaded } = useUser();
  const navigate = useNavigate();
  const { setCurrentUser } = useContext(userContextObj);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { role: "" } });

  if (!isLoaded) return <Spinner />;

  const onSubmit = async (formData) => {
    try {
      const token = await getToken();
      const res = await fetch(`${API_URL}/user-api/create-user`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ role: formData.role }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Profile creation failed");
      }
      const body = await res.json();
      setCurrentUser(body.payload);
      navigate(body.payload.role === "USER" ? "/user-dashboard" : "/author-dashboard");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-start", paddingTop: 80 }}>
      <div className="dark-card" style={{ width: "100%", maxWidth: 420, overflow: "hidden" }}>
        <div className="card-header">
          <h2>Choose your role</h2>
          <p>This cannot be changed later.</p>
        </div>

        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)}>
            {roles.map((opt) => (
              <label key={opt.value} style={radioLabel}>
                <input
                  type="radio"
                  value={opt.value}
                  style={{ marginTop: 2, accentColor: "var(--accent)", flexShrink: 0 }}
                  {...register("role", { required: "Please select a role" })}
                />
                <div>
                  <p style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--text)", marginBottom: 3 }}>{opt.label}</p>
                  <p style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{opt.desc}</p>
                </div>
              </label>
            ))}

            {errors.role && <p className="field-error" style={{ marginBottom: 16 }}>{errors.role.message}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                width: "100%",
                padding: "11px 0",
                marginTop: 8,
                background: "linear-gradient(135deg, var(--accent-dim) 0%, var(--accent) 100%)",
                border: "none",
                borderRadius: 7,
                color: "#fff",
                fontSize: "0.9rem",
                fontWeight: 600,
                cursor: "pointer",
                opacity: isSubmitting ? 0.5 : 1,
                letterSpacing: "0.01em",
              }}
            >
              {isSubmitting ? "Saving…" : "Continue"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

const radioLabel = {
  display: "flex",
  alignItems: "flex-start",
  gap: 12,
  padding: "14px 16px",
  borderRadius: 8,
  border: "1px solid var(--border)",
  marginBottom: 12,
  cursor: "pointer",
  backgroundColor: "var(--bg)",
  transition: "border-color 0.15s",
};

function Spinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", marginTop: 80 }}>
      <span style={{ display: "inline-block", width: 32, height: 32, border: "3px solid var(--accent)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
    </div>
  );
}

export default RoleSelection;
