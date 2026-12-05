import React, { useEffect, useMemo, useState } from "react";

const API_BASE_URL = "https://career-hive-rhmg.onrender.com";
const CATEGORIES = ["All", "Hackathon", "Internship", "Job", "Course"];

const CATEGORY_STYLES = {
  Hackathon: { bg: "#eef2ff", text: "#4338ca", border: "#c7d2fe" },
  Internship: { bg: "#ecfdf5", text: "#047857", border: "#a7f3d0" },
  Job: { bg: "#fffbeb", text: "#b45309", border: "#fde68a" },
  Course: { bg: "#f0f9ff", text: "#0369a1", border: "#bae6fd" },
};

function getPortalUrl(item) {
  if (item && typeof item.applyUrl === "string" && item.applyUrl.trim()) {
    const raw = item.applyUrl.trim();
    return raw.startsWith("http://") || raw.startsWith("https://") ? raw : "https://" + raw;
  }
  const title = (item?.title || "").toLowerCase();
  const org = (item?.organization || "").toLowerCase();
  if (title.includes("smart india hackathon") || title.includes("sih")) return "https://www.sih.gov.in/";
  if (org.includes("flipkart") || org.includes("unstop")) return "https://unstop.com/";
  if (title.includes("codevita") || org.includes("tcs")) return "https://codevita.tcsapps.com/";
  if (title.includes("ethindia") || org.includes("devfolio")) return "https://ethindia.co/";
  if (title.includes("summer of code") || title.includes("gsoc")) return "https://summerofcode.withgoogle.com/";
  if (org.includes("isro") || org.includes("iirs")) return "https://iirs.gov.in/Edusat-News";
  if (title.includes("cs50") || org.includes("harvard")) return "https://cs50.harvard.edu/";
  return "https://unstop.com/";
}

export default function App() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bannerMessage, setBannerMessage] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [onlySaved, setOnlySaved] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("career_hive_saved_ids") || "[]");
    } catch {
      return [];
    }
  });
  const [showPostForm, setShowPostForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    category: "Hackathon",
    title: "",
    organization: "",
    deadline: "",
    location: "",
    stipendOrReward: "",
    description: "",
    applyUrl: "",
  });

  useEffect(() => {
    try {
      localStorage.setItem("career_hive_saved_ids", JSON.stringify(savedIds));
    } catch {}
  }, [savedIds]);

  const fetchOpportunities = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(API_BASE_URL + "/api/opportunities");
      if (!res.ok) throw new Error("Failed to load (" + res.status + ")");
      const data = await res.json();
      setOpportunities(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Backend unreachable");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const toggleSave = (id) =>
    setSavedIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const handleApply = (item) => {
    const url = getPortalUrl(item);
    window.open(url, "_blank", "noopener,noreferrer");
    setBannerMessage("Opened official portal for " + item.title + ": " + url);
  };

  const handleFormChange = (e) =>
    setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleCreateOpportunity = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.organization.trim() || !formData.deadline.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(API_BASE_URL + "/api/opportunities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to publish");
      setOpportunities((p) => [data, ...p]);
      setFormData({
        category: "Hackathon",
        title: "",
        organization: "",
        deadline: "",
        location: "",
        stipendOrReward: "",
        description: "",
        applyUrl: "",
      });
      setShowPostForm(false);
      setBannerMessage("Published " + data.title);
    } catch (err) {
      setBannerMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredOpportunities = useMemo(
    () =>
      opportunities.filter((item) => {
        const catOk =
          selectedCategory === "All" ||
          (item.category || "").toLowerCase() === selectedCategory.toLowerCase();
        const q = searchQuery.trim().toLowerCase();
        const qOk =
          !q ||
          [item.title, item.organization, item.category].some((v) =>
            (v || "").toLowerCase().includes(q)
          );
        const sOk = !onlySaved || savedIds.includes(item.id);
        return catOk && qOk && sOk;
      }),
    [opportunities, selectedCategory, searchQuery, onlySaved, savedIds]
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f8fafc",
        color: "#0f172a",
        fontFamily: "Inter, system-ui, sans-serif",
        padding: "2.25rem 1rem 4rem",
      }}
    >
      <main style={{ maxWidth: "1060px", margin: "0 auto" }}>
        <header
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "18px",
            padding: "1.85rem",
            boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
            marginBottom: "1.35rem",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: "1rem",
            }}
          >
            <div>
              <span
                style={{
                  display: "inline-block",
                  padding: "0.28rem 0.75rem",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  color: "#4338ca",
                  backgroundColor: "#eef2ff",
                  border: "1px solid #c7d2fe",
                  borderRadius: "999px",
                  marginBottom: "0.65rem",
                }}
              >
                STUDENT OPPORTUNITY HUB
              </span>
              <h1 style={{ margin: 0, fontSize: "2rem", fontWeight: 800, color: "#0f172a" }}>
                Career Hive
              </h1>
              <p style={{ margin: "0.4rem 0 0", color: "#475569", fontSize: "0.98rem" }}>
                Hackathons, Internships, Jobs & Courses with direct official portals.
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <div
                style={{
                  backgroundColor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: "14px",
                  padding: "0.7rem 1.05rem",
                  textAlign: "center",
                  minWidth: "96px",
                }}
              >
                <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "#4f46e5" }}>
                  {opportunities.length}
                </div>
                <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#64748b" }}>
                  Opportunities
                </div>
              </div>
              <div
                style={{
                  backgroundColor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: "14px",
                  padding: "0.7rem 1.05rem",
                  textAlign: "center",
                  minWidth: "84px",
                }}
              >
                <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "#059669" }}>
                  {savedIds.length}
                </div>
                <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#64748b" }}>
                  Saved
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: "1.3rem" }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hackathons, companies, roles, or courses..."
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "0.8rem 1.05rem",
                borderRadius: "12px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#f8fafc",
                color: "#0f172a",
                fontSize: "0.95rem",
              }}
            />
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "0.75rem",
              marginTop: "1.05rem",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
              {CATEGORIES.map((cat) => {
                const active = !onlySaved && selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setOnlySaved(false);
                      setSelectedCategory(cat);
                    }}
                    style={{
                      padding: "0.48rem 0.95rem",
                      borderRadius: "999px",
                      border: active ? "1px solid #4f46e5" : "1px solid #cbd5e1",
                      backgroundColor: active ? "#4f46e5" : "#ffffff",
                      color: active ? "#ffffff" : "#334155",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      cursor: "pointer",
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setOnlySaved((p) => !p)}
                style={{
                  padding: "0.48rem 0.95rem",
                  borderRadius: "999px",
                  border: onlySaved ? "1px solid #059669" : "1px solid #cbd5e1",
                  backgroundColor: onlySaved ? "#059669" : "#ffffff",
                  color: onlySaved ? "#ffffff" : "#334155",
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  cursor: "pointer",
                }}
              >
                Saved ({savedIds.length})
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowPostForm((p) => !p)}
              style={{
                padding: "0.52rem 1.05rem",
                borderRadius: "11px",
                border: "1px solid #4f46e5",
                backgroundColor: showPostForm ? "#eef2ff" : "#4f46e5",
                color: showPostForm ? "#4338ca" : "#ffffff",
                fontWeight: 700,
                fontSize: "0.88rem",
                cursor: "pointer",
              }}
            >
              {showPostForm ? "Close Form" : "+ Post Opportunity"}
            </button>
          </div>
        </header>

        {bannerMessage && (
          <div
            style={{
              backgroundColor: "#eef2ff",
              border: "1px solid #c7d2fe",
              color: "#3730a3",
              borderRadius: "12px",
              padding: "0.8rem 1rem",
              marginBottom: "1.15rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "0.9rem",
              fontWeight: 500,
            }}
          >
            <span>{bannerMessage}</span>
            <button
              type="button"
              onClick={() => setBannerMessage("")}
              style={{
                background: "transparent",
                border: "none",
                color: "#3730a3",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              x
            </button>
          </div>
        )}

        {showPostForm && (
          <form
            onSubmit={handleCreateOpportunity}
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "16px",
              padding: "1.45rem",
              marginBottom: "1.35rem",
              display: "grid",
              gap: "0.85rem",
            }}
          >
            <h2 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 700, color: "#0f172a" }}>
              Post a New Opportunity
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                gap: "0.75rem",
              }}
            >
              <select
                name="category"
                value={formData.category}
                onChange={handleFormChange}
                style={{
                  padding: "0.68rem 0.75rem",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                }}
              >
                <option value="Hackathon">Hackathon</option>
                <option value="Internship">Internship</option>
                <option value="Job">Job</option>
                <option value="Course">Course</option>
              </select>
              <input
                name="title"
                value={formData.title}
                onChange={handleFormChange}
                placeholder="Title *"
                required
                style={{
                  padding: "0.68rem 0.75rem",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                }}
              />
              <input
                name="organization"
                value={formData.organization}
                onChange={handleFormChange}
                placeholder="Organization *"
                required
                style={{
                  padding: "0.68rem 0.75rem",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                }}
              />
              <input
                name="deadline"
                value={formData.deadline}
                onChange={handleFormChange}
                placeholder="Deadline *"
                required
                style={{
                  padding: "0.68rem 0.75rem",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                }}
              />
              <input
                name="location"
                value={formData.location}
                onChange={handleFormChange}
                placeholder="Location"
                style={{
                  padding: "0.68rem 0.75rem",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                }}
              />
              <input
                name="stipendOrReward"
                value={formData.stipendOrReward}
                onChange={handleFormChange}
                placeholder="Stipend / Reward"
                style={{
                  padding: "0.68rem 0.75rem",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#0f172a",
                }}
              />
            </div>
            <input
              name="applyUrl"
              value={formData.applyUrl}
              onChange={handleFormChange}
              placeholder="Official Portal URL (e.g. https://www.sih.gov.in/)"
              style={{
                padding: "0.68rem 0.75rem",
                borderRadius: "10px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                color: "#0f172a",
              }}
            />
            <textarea
              name="description"
              value={formData.description}
              onChange={handleFormChange}
              placeholder="Description..."
              rows={3}
              style={{
                padding: "0.68rem 0.75rem",
                borderRadius: "10px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                color: "#0f172a",
              }}
            />
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.6rem" }}>
              <button
                type="button"
                onClick={() => setShowPostForm(false)}
                style={{
                  padding: "0.58rem 1rem",
                  borderRadius: "9px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  color: "#334155",
                  fontWeight: 600,
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  padding: "0.58rem 1.15rem",
                  borderRadius: "9px",
                  border: "none",
                  backgroundColor: "#4f46e5",
                  color: "#ffffff",
                  fontWeight: 700,
                }}
              >
                {submitting ? "Publishing..." : "Publish"}
              </button>
            </div>
          </form>
        )}

        {loading && (
          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "16px",
              padding: "2.25rem",
              textAlign: "center",
              color: "#475569",
            }}
          >
            Loading opportunities...
          </div>
        )}

        {!loading && error && (
          <div
            style={{
              backgroundColor: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: "16px",
              padding: "1.5rem",
              color: "#991b1b",
            }}
          >
            Error: {error}
          </div>
        )}

        {!loading && !error && filteredOpportunities.length > 0 && (
          <section
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))",
              gap: "1.2rem",
            }}
          >
            {filteredOpportunities.map((item) => {
              const isSaved = savedIds.includes(item.id);
              const isExpanded = expandedId === item.id;
              const badge = CATEGORY_STYLES[item.category] || {
                bg: "#f1f5f9",
                text: "#334155",
                border: "#cbd5e1",
              };
              const portalUrl = getPortalUrl(item);

              return (
                <article
                  key={item.id}
                  style={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "16px",
                    padding: "1.35rem",
                    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "1.1rem",
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "0.5rem",
                        marginBottom: "0.8rem",
                      }}
                    >
                      <span
                        style={{
                          padding: "0.28rem 0.7rem",
                          borderRadius: "999px",
                          fontSize: "0.74rem",
                          fontWeight: 700,
                          backgroundColor: badge.bg,
                          color: badge.text,
                          border: "1px solid " + badge.border,
                        }}
                      >
                        {item.category || "Opportunity"}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSave(item.id)}
                        style={{
                          padding: "0.32rem 0.7rem",
                          borderRadius: "8px",
                          border: isSaved ? "1px solid #a7f3d0" : "1px solid #cbd5e1",
                          backgroundColor: isSaved ? "#ecfdf5" : "#ffffff",
                          color: isSaved ? "#047857" : "#475569",
                          fontSize: "0.78rem",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        {isSaved ? "Saved" : "Save"}
                      </button>
                    </div>
                    <h3
                      style={{
                        margin: "0 0 0.55rem",
                        fontSize: "1.14rem",
                        fontWeight: 700,
                        color: "#0f172a",
                        lineHeight: 1.38,
                      }}
                    >
                      {item.title}
                    </h3>
                    <p style={{ margin: "0.25rem 0", fontSize: "0.88rem", color: "#475569" }}>
                      <strong style={{ color: "#1e293b" }}>Host:</strong> {item.organization}
                    </p>
                    <p style={{ margin: "0.25rem 0", fontSize: "0.88rem", color: "#475569" }}>
                      <strong style={{ color: "#1e293b" }}>Deadline:</strong> {item.deadline}
                    </p>
                    <p style={{ margin: "0.3rem 0 0", fontSize: "0.82rem", color: "#64748b" }}>
                      <strong style={{ color: "#334155" }}>Portal:</strong>{" "}
                      <a
                        href={portalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "#4f46e5", textDecoration: "none", fontWeight: 600 }}
                      >
                        {portalUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                      </a>
                    </p>
                    {isExpanded && (
                      <div
                        style={{
                          marginTop: "0.9rem",
                          paddingTop: "0.9rem",
                          borderTop: "1px solid #e2e8f0",
                          fontSize: "0.86rem",
                          color: "#334155",
                          lineHeight: 1.55,
                        }}
                      >
                        {item.location && (
                          <p style={{ margin: "0.25rem 0" }}>
                            <strong>Location:</strong> {item.location}
                          </p>
                        )}
                        {item.stipendOrReward && (
                          <p style={{ margin: "0.25rem 0" }}>
                            <strong>Reward:</strong> {item.stipendOrReward}
                          </p>
                        )}
                        {item.description && (
                          <p style={{ margin: "0.5rem 0 0", color: "#475569" }}>
                            {item.description}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: "0.6rem" }}>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      style={{
                        flex: 1,
                        padding: "0.58rem 0.8rem",
                        borderRadius: "10px",
                        border: "1px solid #cbd5e1",
                        backgroundColor: "#f8fafc",
                        color: "#0f172a",
                        fontWeight: 600,
                        fontSize: "0.86rem",
                        cursor: "pointer",
                      }}
                    >
                      {isExpanded ? "Hide Details" : "Details"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApply(item)}
                      style={{
                        flex: 1,
                        padding: "0.58rem 0.8rem",
                        borderRadius: "10px",
                        border: "none",
                        backgroundColor: "#4f46e5",
                        color: "#ffffff",
                        fontWeight: 700,
                        fontSize: "0.86rem",
                        cursor: "pointer",
                      }}
                    >
                      {item.category === "Course" ? "Enroll" : "Apply"}
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}

