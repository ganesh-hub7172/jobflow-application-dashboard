import React, { useMemo, useState } from "react";

const initialJobs = [
  { id: 1, company: "Cisco", role: "Software Engineer Intern", location: "Hyderabad", status: "Applied", date: "2026-08-10", source: "LinkedIn" },
  { id: 2, company: "IBM", role: "Associate Software Developer", location: "Bengaluru", status: "Interview", date: "2026-08-08", source: "Careers" },
  { id: 3, company: "TCS", role: "Graduate Engineer Trainee", location: "Hyderabad", status: "Assessment", date: "2026-08-06", source: "Naukri" },
  { id: 4, company: "Infosys", role: "Systems Engineer", location: "Pune", status: "Rejected", date: "2026-08-02", source: "Portal" },
  { id: 5, company: "Accenture", role: "Frontend Developer", location: "Hyderabad", status: "Selected", date: "2026-07-28", source: "LinkedIn" }
];

const statuses = ["All", "Applied", "Assessment", "Interview", "Selected", "Rejected"];

function App() {
  const [jobs, setJobs] = useState(() => {
    const saved = localStorage.getItem("jobflow-jobs");
    return saved ? JSON.parse(saved) : initialJobs;
  });
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ company: "", role: "", location: "", status: "Applied", source: "LinkedIn" });

  const persist = (next) => {
    setJobs(next);
    localStorage.setItem("jobflow-jobs", JSON.stringify(next));
  };

  const filtered = useMemo(() => jobs.filter(j => {
    const text = `${j.company} ${j.role} ${j.location} ${j.source}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (status === "All" || j.status === status);
  }), [jobs, query, status]);

  const stats = {
    total: jobs.length,
    interviews: jobs.filter(j => j.status === "Interview").length,
    selected: jobs.filter(j => j.status === "Selected").length,
    active: jobs.filter(j => !["Rejected", "Selected"].includes(j.status)).length
  };

  function addJob(e) {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) return;
    const next = [
      { id: Date.now(), ...form, location: form.location || "Remote", date: new Date().toISOString().slice(0, 10) },
      ...jobs
    ];
    persist(next);
    setForm({ company: "", role: "", location: "", status: "Applied", source: "LinkedIn" });
    setShowForm(false);
  }

  function removeJob(id) {
    persist(jobs.filter(j => j.id !== id));
  }

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <div className="brand">Job<span>Flow</span></div>
          <p>Track every application. Focus on the next opportunity.</p>
        </div>
        <button className="primary" onClick={() => setShowForm(true)}>+ Add Application</button>
      </header>

      <main>
        <section className="hero">
          <div>
            <h1>Application Overview</h1>
            <p>Your job search, organized in one place.</p>
          </div>
          <div className="progress"><div className="progress-fill" style={{width: `${Math.min(stats.active * 12 + stats.interviews * 10 + 20, 100)}%`}} /></div>
        </section>

        <section className="stats">
          <Stat label="Total Applications" value={stats.total} />
          <Stat label="Active" value={stats.active} />
          <Stat label="Interviews" value={stats.interviews} />
          <Stat label="Selected" value={stats.selected} />
        </section>

        <section className="toolbar">
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search company, role, location..." />
          <div className="filters">
            {statuses.map(s => <button key={s} className={status === s ? "filter active" : "filter"} onClick={() => setStatus(s)}>{s}</button>)}
          </div>
        </section>

        <section className="table-card">
          <div className="table-head"><span>Company</span><span>Role</span><span>Location</span><span>Status</span><span>Applied</span><span></span></div>
          {filtered.length ? filtered.map(job => (
            <div className="job-row" key={job.id}>
              <div className="company"><div className="logo">{job.company[0]}</div><div><strong>{job.company}</strong><small>{job.source}</small></div></div>
              <div>{job.role}</div>
              <div>{job.location}</div>
              <div><span className={`badge ${job.status.toLowerCase()}`}>{job.status}</span></div>
              <div>{job.date}</div>
              <button className="delete" onClick={() => removeJob(job.id)} title="Delete">×</button>
            </div>
          )) : <div className="empty">No applications match your filters.</div>}
        </section>
      </main>

      {showForm && (
        <div className="modal-backdrop" onMouseDown={() => setShowForm(false)}>
          <form className="modal" onSubmit={addJob} onMouseDown={e => e.stopPropagation()}>
            <div className="modal-title"><h2>Add Application</h2><button type="button" className="close" onClick={() => setShowForm(false)}>×</button></div>
            <label>Company<input required value={form.company} onChange={e => setForm({...form, company: e.target.value})} placeholder="e.g. Microsoft" /></label>
            <label>Role<input required value={form.role} onChange={e => setForm({...form, role: e.target.value})} placeholder="e.g. Software Engineer" /></label>
            <label>Location<input value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="Hyderabad / Remote" /></label>
            <label>Status<select value={form.status} onChange={e => setForm({...form, status: e.target.value})}>{statuses.slice(1).map(s => <option key={s}>{s}</option>)}</select></label>
            <label>Source<select value={form.source} onChange={e => setForm({...form, source: e.target.value})}><option>LinkedIn</option><option>Naukri</option><option>Company Portal</option><option>Referral</option></select></label>
            <button className="primary full" type="submit">Save Application</button>
          </form>
        </div>
      )}
    </div>
  );
}

function Stat({label, value}) {
  return <div className="stat"><span>{label}</span><strong>{value}</strong></div>;
}

export default App;
