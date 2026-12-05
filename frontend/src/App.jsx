import { useEffect, useMemo, useState } from 'react';

const CATEGORIES = ['All', 'Hackathon', 'Internship', 'Job', 'Course'];

function App() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedIds, setSavedIds] = useState([]);
  const [onlySaved, setOnlySaved] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [appliedMessage, setAppliedMessage] = useState('');
  const [showPostForm, setShowPostForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ category: 'Hackathon', title: '', organization: '', deadline: '', location: '', stipendOrReward: '', description: '' });

  useEffect(() => {
    fetch('https://career-hive-rhmg.onrender.com/api/opportunities')
      .then((res) => {
        if (!res.ok) throw new Error('API request failed');
        return res.json();
      })
      .then((data) => {
        setOpportunities(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const toggleSave = (id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleApply = (item) => {
    const actionWord = item.category === 'Course' ? 'Enrolled in' : 'Applied to';
    setAppliedMessage(`${actionWord} "${item.title}" (${item.organization}).`);
    setTimeout(() => setAppliedMessage(''), 4000);
  };

  const handleCreateOpportunity = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.organization.trim() || !formData.deadline.trim()) {
      setBannerMessage('Please fill Title, Organization, and Deadline.');
      return;
    }
    setSubmitting(true);
    setBannerMessage('');
    try {
      const res = await fetch('https://career-hive-rhmg.onrender.com/api/opportunities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to post opportunity');
      }
      const created = await res.json();
      setOpportunities((prev) => [created, ...prev]);
      setFormData({
        category: 'Hackathon',
        title: '',
        organization: '',
        deadline: '',
        location: '',
        stipendOrReward: '',
        description: '',
      });
      setShowPostForm(false);
      setBannerMessage(`Added "${created.title}" to Career Hive.`);
    } catch (err) {
      setBannerMessage(err.message || 'Error posting opportunity.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredOpportunities = useMemo(() => {
    return opportunities.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        (item.category && item.category.toLowerCase() === selectedCategory.toLowerCase());

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (item.title && item.title.toLowerCase().includes(q)) ||
        (item.organization && item.organization.toLowerCase().includes(q)) ||
        (item.category && item.category.toLowerCase().includes(q));

      const matchesSaved = !onlySaved || savedIds.includes(item.id);

      return matchesCategory && matchesSearch && matchesSaved;
    });
  }, [opportunities, selectedCategory, searchQuery, onlySaved, savedIds]);

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#0f172a',
        color: '#f8fafc',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: '2rem 1rem 4rem',
      }}
    >
      <main style={{ maxWidth: '920px', margin: '0 auto' }}>
        <header
          style={{
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            border: '1px solid #334155',
            borderRadius: '16px',
            padding: '1.75rem',
            marginBottom: '1.5rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
            }}
          >
            <div>
              <span
                style={{
                  display: 'inline-block',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: '#38bdf8',
                  backgroundColor: 'rgba(56, 189, 248, 0.12)',
                  padding: '0.25rem 0.65rem',
                  borderRadius: '999px',
                  marginBottom: '0.5rem',
                }}
              >
                Student Opportunity Hub
              </span>
              <h1 style={{ margin: 0, fontSize: '2rem' }}>Career Hive</h1>
              <p style={{ margin: '0.35rem 0 0', color: '#cbd5e1' }}>
                Hackathons, Internships, Jobs & Courses — discover, save, and take action in one place.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div
                style={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '12px',
                  padding: '0.6rem 0.9rem',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#38bdf8' }}>
                  {opportunities.length}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Total Listed</div>
              </div>
              <div
                style={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '12px',
                  padding: '0.6rem 0.9rem',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#4ade80' }}>
                  {savedIds.length}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Saved</div>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginTop: '1.25rem',
              alignItems: 'center',
            }}
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, organization, or category..."
              style={{
                flex: '1 1 260px',
                padding: '0.65rem 0.9rem',
                borderRadius: '10px',
                border: '1px solid #475569',
                backgroundColor: '#0f172a',
                color: '#f8fafc',
                fontSize: '0.95rem',
                outline: 'none',
              }}
            />

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat && !onlySaved;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setOnlySaved(false);
                      setSelectedCategory(cat);
                    }}
                    style={{
                      padding: '0.55rem 0.9rem',
                      borderRadius: '10px',
                      border: active ? '1px solid #38bdf8' : '1px solid #334155',
                      backgroundColor: active ? '#0284c7' : '#1e293b',
                      color: '#f8fafc',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.88rem',
                    }}
                  >
                    {cat}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setOnlySaved((prev) => !prev)}
                style={{
                  padding: '0.55rem 0.9rem',
                  borderRadius: '10px',
                  border: onlySaved ? '1px solid #4ade80' : '1px solid #334155',
                  backgroundColor: onlySaved ? '#15803d' : '#1e293b',
                  color: '#f8fafc',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: '0.88rem',
                }}
              >
                Saved ({savedIds.length})
              </button>
              <button
                type="button"
                onClick={() => setShowPostForm((prev) => !prev)}
                style={{
                  padding: '0.45rem 0.85rem',
                  borderRadius: '999px',
                  border: '1px solid #38bdf8',
                  backgroundColor: showPostForm ? '#38bdf8' : 'transparent',
                  color: showPostForm ? '#0f172a' : '#38bdf8',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                }}
              >
                {showPostForm ? 'Close Form' : '+ Post Opportunity'}
              </button>
            </div>
          </div>
        </header>

        {appliedMessage && (
          <div
            style={{
              backgroundColor: 'rgba(74, 222, 128, 0.14)',
              border: '1px solid #4ade80',
              color: '#bbf7d0',
              padding: '0.85rem 1rem',
              borderRadius: '12px',
              marginBottom: '1.25rem',
              fontWeight: 500,
            }}
          >
            {appliedMessage}
          </div>
        )}

        {loading && <p style={{ color: '#94a3b8' }}>Loading opportunities...</p>}
        {error && (
          <p style={{ color: '#f87171', fontWeight: 600 }}>
            Error: {error} — Make sure backend is running on port 5000.
          </p>
        )}

        {!loading && !error && filteredOpportunities.length === 0 && (
          <div
            style={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '14px',
              padding: '2rem',
              textAlign: 'center',
              color: '#cbd5e1',
            }}
          >
            <p style={{ margin: '0 0 0.75rem', fontSize: '1.05rem' }}>
              No matching opportunities found.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
                setOnlySaved(false);
              }}
              style={{
                padding: '0.55rem 1rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#38bdf8',
                color: '#0f172a',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Reset Filters
            </button>
          </div>
        )}

        {showPostForm && (
          <form
            onSubmit={handleCreateOpportunity}
            style={{
              marginTop: '1rem',
              padding: '1rem',
              borderRadius: '12px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              display: 'grid',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                style={{ padding: '0.6rem', borderRadius: '8px', backgroundColor: '#1e293b', color: '#f8fafc', border: '1px solid #475569' }}
              >
                <option value="Hackathon">Hackathon</option>
                <option value="Internship">Internship</option>
                <option value="Job">Job</option>
                <option value="Course">Course</option>
              </select>
              <input
                type="text"
                placeholder="Title (e.g., SIH / React Intern)*"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                style={{ padding: '0.6rem', borderRadius: '8px', backgroundColor: '#1e293b', color: '#f8fafc', border: '1px solid #475569' }}
              />
              <input
                type="text"
                placeholder="Organization / Platform*"
                value={formData.organization}
                onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                style={{ padding: '0.6rem', borderRadius: '8px', backgroundColor: '#1e293b', color: '#f8fafc', border: '1px solid #475569' }}
              />
              <input
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                style={{ padding: '0.6rem', borderRadius: '8px', backgroundColor: '#1e293b', color: '#f8fafc', border: '1px solid #475569' }}
              />
              <input
                type="text"
                placeholder="Location (e.g., Online / Bengaluru)"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                style={{ padding: '0.6rem', borderRadius: '8px', backgroundColor: '#1e293b', color: '#f8fafc', border: '1px solid #475569' }}
              />
              <input
                type="text"
                placeholder="Stipend / Prize / Free"
                value={formData.stipendOrReward}
                onChange={(e) => setFormData({ ...formData, stipendOrReward: e.target.value })}
                style={{ padding: '0.6rem', borderRadius: '8px', backgroundColor: '#1e293b', color: '#f8fafc', border: '1px solid #475569' }}
              />
            </div>
            <textarea
              rows={2}
              placeholder="Short description, eligibility, or official portal details..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              style={{ padding: '0.6rem', borderRadius: '8px', backgroundColor: '#1e293b', color: '#f8fafc', border: '1px solid #475569' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button
                type="button"
                onClick={() => setShowPostForm(false)}
                style={{ padding: '0.55rem 0.9rem', borderRadius: '8px', border: '1px solid #475569', backgroundColor: 'transparent', color: '#cbd5e1', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                style={{ padding: '0.55rem 1rem', borderRadius: '8px', border: 'none', backgroundColor: '#38bdf8', color: '#0f172a', fontWeight: 700, cursor: 'pointer' }}
              >
                {submitting ? 'Posting...' : 'Publish Opportunity'}
              </button>
            </div>
          </form>
        )}

        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
            gap: '1rem',
          }}
        >

        {filteredOpportunities.map((item) => {
            const isSaved = savedIds.includes(item.id);
            const isExpanded = expandedId === item.id;

            return (
              <article
                key={item.id}
                style={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '14px',
                  padding: '1.15rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.9rem',
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.5rem',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        padding: '0.2rem 0.6rem',
                        borderRadius: '999px',
                        backgroundColor: 'rgba(56, 189, 248, 0.15)',
                        color: '#7dd3fc',
                      }}
                    >
                      {item.category || 'Opportunity'}
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleSave(item.id)}
                      style={{
                        background: 'transparent',
                        border: '1px solid #475569',
                        color: isSaved ? '#4ade80' : '#cbd5e1',
                        borderRadius: '8px',
                        padding: '0.25rem 0.55rem',
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                        fontWeight: 600,
                      }}
                    >
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>

                  <h2 style={{ margin: '0.25rem 0 0.45rem', fontSize: '1.15rem', lineHeight: 1.35 }}>
                    {item.title}
                  </h2>
                  <p style={{ margin: '0 0 0.25rem', color: '#cbd5e1', fontSize: '0.92rem' }}>
                    <strong>Organization:</strong> {item.organization}
                  </p>
                  <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.88rem' }}>
                    <strong>Deadline:</strong> {item.deadline}
                  </p>

                  {isExpanded && (
                    <div
                      style={{
                        marginTop: '0.75rem',
                        paddingTop: '0.75rem',
                        borderTop: '1px solid #334155',
                        fontSize: '0.88rem',
                        color: '#e2e8f0',
                      }}
                    >
                      <p style={{ margin: '0 0 0.35rem' }}>
                        {item.description ||
                          'Curated student opportunity via Career Hive. Check eligibility and submit before the deadline.'}
                      </p>
                      {item.location && (
                        <p style={{ margin: '0 0 0.25rem', color: '#94a3b8' }}>
                          <strong>Mode / Location:</strong> {item.location}
                        </p>
                      )}
                      {item.stipendOrReward && (
                        <p style={{ margin: 0, color: '#94a3b8' }}>
                          <strong>Benefit / Stipend:</strong> {item.stipendOrReward}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', paddingTop: '0.25rem' }}>
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    style={{
                      flex: 1,
                      padding: '0.55rem 0.75rem',
                      borderRadius: '9px',
                      border: '1px solid #475569',
                      backgroundColor: '#0f172a',
                      color: '#f8fafc',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                    }}
                  >
                    {isExpanded ? 'Hide Details' : 'Details'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApply(item)}
                    style={{
                      flex: 1,
                      padding: '0.55rem 0.75rem',
                      borderRadius: '9px',
                      border: 'none',
                      backgroundColor: '#38bdf8',
                      color: '#0f172a',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                    }}
                  >
                    {item.category === 'Course' ? 'Enroll' : 'Apply'}
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}

export default App;
