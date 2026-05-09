import { useForm } from "react-hook-form";
import { useContext, useState } from "react";
import { userContextObj } from "../contexts/AuthorContext";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import AIAssistPanel from "./AIAssistPanel";
import { API_URL } from "../config";

function PostArticle() {
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm();
  const { currentUser } = useContext(userContextObj);
  const { getToken } = useAuth();
  const navigate = useNavigate();
  const [err, setErr] = useState("");

  const contentValue = watch("content", "");

  const postNewArticle = async (formData) => {
    try {
      setErr("");
      const token = await getToken();
      const res = await fetch(`${API_URL}/author-api/article`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: formData.title, category: formData.category, content: formData.content }),
      });
      const data = await res.json();
      if (res.status === 201) navigate("/author-dashboard/articles");
      else setErr(data.message || "Failed to publish article");
    } catch {
      setErr("Failed to publish article. Please try again.");
    }
  };

  return (
    <div className="content-narrow">
      <div className="dark-card" style={{ overflow: "hidden" }}>
        <div className="card-header">
          <h2>Write an Article</h2>
          <p>Hi {currentUser?.firstName} — share something worth reading.</p>
        </div>

        <div className="card-body">
          {err && <div className="error-banner">{err}</div>}

          <form onSubmit={handleSubmit(postNewArticle)}>
            <div className="field-group">
              <label className="field-label">Title</label>
              <input
                className="dark-input"
                placeholder="Your article title…"
                {...register("title", { required: true })}
              />
              {errors.title && <p className="field-error">Title is required</p>}
            </div>

            <div className="field-group">
              <label className="field-label">Category</label>
              <select className="dark-input" defaultValue="" {...register("category", { required: true })}>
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
                placeholder="Write your article here…"
                {...register("content", { required: true })}
              />
              {errors.content && <p className="field-error">Content is required</p>}
            </div>

            <AIAssistPanel
              content={contentValue}
              onAccept={(text) => setValue("content", text, { shouldValidate: true })}
            />

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 28, paddingTop: 24, borderTop: "1px solid var(--border)" }}>
              <button type="submit" className="add-article-btn" disabled={isSubmitting}>
                {isSubmitting ? "Publishing…" : "Publish Article"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default PostArticle;
