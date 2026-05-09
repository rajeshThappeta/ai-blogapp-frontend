import { useForm } from "react-hook-form";
import { useContext, useState } from "react";
import { userContextObj } from "../contexts/AuthorContext";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import AIAssistPanel from "./AIAssistPanel";
import { API_URL } from "../config";

function EditArticle() {
  const { state: article } = useLocation();
  const { currentUser } = useContext(userContextObj);
  const { getToken } = useAuth();
  const navigate = useNavigate();
  const [err, setErr] = useState("");

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      title:    article?.title    ?? "",
      category: article?.category ?? "",
      content:  article?.content  ?? "",
    },
  });

  const contentValue = watch("content", "");

  if (!article) {
    return (
      <div style={{ textAlign: "center", marginTop: 100 }}>
        <p style={{ color: "var(--muted)", marginBottom: 20 }}>Article not found. Navigate from the articles list.</p>
        <button className="custom-btn" onClick={() => navigate(-1)}>Go Back</button>
      </div>
    );
  }

  const saveArticle = async (formData) => {
    try {
      setErr("");
      const token = await getToken();
      const res = await fetch(`${API_URL}/author-api/articles/${article._id}/edit`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: formData.title, category: formData.category, content: formData.content }),
      });
      const data = await res.json();
      if (data.message === "Article updated") navigate("/author-dashboard/articles");
      else setErr(data.message || "Failed to save changes");
    } catch {
      setErr("Failed to save changes. Please try again.");
    }
  };

  return (
    <div className="content-narrow">
      <div className="dark-card" style={{ overflow: "hidden" }}>
        <div className="card-header">
          <h2>Edit Article</h2>
          <p>Hi {currentUser?.firstName} — update your article below.</p>
        </div>

        <div className="card-body">
          {err && <div className="error-banner">{err}</div>}

          <form onSubmit={handleSubmit(saveArticle)}>
            <div className="field-group">
              <label className="field-label">Title</label>
              <input
                className="dark-input"
                placeholder="Article title…"
                {...register("title", { required: true })}
              />
              {errors.title && <p className="field-error">Title is required</p>}
            </div>

            <div className="field-group">
              <label className="field-label">Category</label>
              <select className="dark-input" {...register("category", { required: true })}>
                <option value="" disabled>Select a category</option>
                <option value="programming">Programming</option>
                <option value="AI&ML">AI &amp; ML</option>
                <option value="database">Database</option>
              </select>
              {errors.category && <p className="field-error">Please select a category</p>}
            </div>

            <div className="field-group">
              <label className="field-label">Content</label>
              <textarea
                className="dark-input"
                style={{ resize: "none" }}
                rows={14}
                placeholder="Article content…"
                {...register("content", { required: true })}
              />
              {errors.content && <p className="field-error">Content is required</p>}
            </div>

            <AIAssistPanel
              content={contentValue}
              onAccept={(text) => setValue("content", text, { shouldValidate: true })}
            />

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 28, paddingTop: 24, borderTop: "1px solid var(--border)" }}>
              <button
                type="button"
                onClick={() => navigate(-1)}
                style={{ background: "none", border: "none", color: "var(--muted)", fontSize: "0.85rem", cursor: "pointer" }}
              >
                ← Cancel
              </button>
              <button type="submit" className="add-article-btn" disabled={isSubmitting}>
                {isSubmitting ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditArticle;
