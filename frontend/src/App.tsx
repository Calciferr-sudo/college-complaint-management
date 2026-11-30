import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle, ArrowDownUp, CheckCircle2, ChevronDown, ClipboardList,
  Clock3, FileText, Filter, LayoutDashboard, Menu, Plus, Search,
  ShieldCheck, Trash2, Pencil, MapPin, CalendarDays, X
} from "lucide-react";
import ComplaintForm from "./components/ComplaintForm";
import { complaintApi } from "./services/api";
import type { Complaint, ComplaintCategory, ComplaintInput, ComplaintStatus } from "./types/complaint";

const categories: ComplaintCategory[] = ["Classroom", "Laboratory", "Hostel", "Internet", "Library", "Washroom", "Transport", "Other"];
const statuses: (ComplaintStatus | "All")[] = ["All", "Pending", "In Progress", "Resolved"];

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function App() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "All") params.set("status", statusFilter);
      if (categoryFilter !== "All") params.set("category", categoryFilter);
      setComplaints(await complaintApi.getAll(params));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load complaints");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadComplaints(); }, 250);
    return () => window.clearTimeout(timer);
  }, [loadComplaints]);

  const stats = useMemo(() => ({
    total: complaints.length,
    pending: complaints.filter((item) => item.status === "Pending").length,
    progress: complaints.filter((item) => item.status === "In Progress").length,
    resolved: complaints.filter((item) => item.status === "Resolved").length
  }), [complaints]);

  async function saveComplaint(data: ComplaintInput) {
    if (editing) await complaintApi.update(editing._id, data);
    else await complaintApi.create(data);
    setFormOpen(false);
    setEditing(null);
    setNotice(editing ? "Complaint updated successfully." : "Complaint submitted successfully.");
    await loadComplaints();
    window.setTimeout(() => setNotice(""), 3500);
  }

  async function deleteComplaint(item: Complaint) {
    if (!window.confirm(`Delete "${item.title}"? This action cannot be undone.`)) return;
    try {
      await complaintApi.remove(item._id);
      setNotice("Complaint deleted successfully.");
      await loadComplaints();
      window.setTimeout(() => setNotice(""), 3500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete complaint");
    }
  }

  async function quickStatus(item: Complaint, status: ComplaintStatus) {
    try {
      await complaintApi.update(item._id, {
        title: item.title, description: item.description, category: item.category,
        location: item.location, status
      });
      await loadComplaints();
      setNotice(`Status changed to ${status}.`);
      window.setTimeout(() => setNotice(""), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update status");
    }
  }

  function openEdit(item: Complaint) { setEditing(item); setFormOpen(true); }
  function openCreate() { setEditing(null); setFormOpen(true); }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><ShieldCheck size={23} /></div><div><strong>CampusCare</strong><span>STUDENT SERVICES</span></div><button className="mobile-close" onClick={() => setMobileNav(false)}><X /></button></div>
        <div className="nav-caption">WORKSPACE</div>
        <button className="side-link active"><LayoutDashboard size={18} /> Overview</button>
        <button className="side-link" onClick={() => { setStatusFilter("All"); setCategoryFilter("All"); }}><ClipboardList size={18} /> All complaints <span className="nav-count">{complaints.length}</span></button>
        <div className="nav-caption nav-caption-spaced">STATUS</div>
        {statuses.slice(1).map((status) => <button className="side-link" key={status} onClick={() => setStatusFilter(status)}><span className={`nav-dot ${status.toLowerCase().replace(" ", "-")}`} />{status}</button>)}
        <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><FileText size={18} /></div><strong>Need to report an issue?</strong><p>Help make your campus better, one report at a time.</p><button onClick={openCreate}>Submit a complaint <Plus size={14} /></button></div><div className="sidebar-footer">CAMPUSCARE <span>•</span> v1.0.0</div></div>
      </aside>

      {mobileNav && <div className="mobile-overlay" onClick={() => setMobileNav(false)} />}
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu /></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>Overview</strong></div>
          <div className="topbar-right"><span className="system-status"><span /> System operational</span><div className="avatar">CC</div></div>
        </header>

        <div className="page-content">
          <div className="welcome-row">
            <div><div className="eyebrow">CAMPUS ADMINISTRATION</div><h1>Complaint overview</h1><p className="page-subtitle">Monitor, manage, and resolve campus concerns in one place.</p></div>
            <button className="btn btn-primary primary-button add-button" onClick={openCreate}><Plus size={18} /> New complaint</button>
          </div>

          {notice && <div className="alert alert-success notice"><CheckCircle2 size={17} />{notice}<button onClick={() => setNotice("")}><X size={16} /></button></div>}
          {error && <div className="alert alert-danger notice"><AlertCircle size={17} />{error}<button onClick={() => setError("")}><X size={16} /></button></div>}

          <section className="stats-grid">
            <StatCard label="Total complaints" value={stats.total} icon={<ClipboardList />} tone="blue" note="Matching current filters" />
            <StatCard label="Pending" value={stats.pending} icon={<Clock3 />} tone="amber" note="Awaiting attention" />
            <StatCard label="In progress" value={stats.progress} icon={<ArrowDownUp />} tone="violet" note="Currently being handled" />
            <StatCard label="Resolved" value={stats.resolved} icon={<CheckCircle2 />} tone="green" note="Successfully addressed" />
          </section>

          <section className="content-card">
            <div className="table-heading"><div><h2>Complaint records</h2><p>Review and manage submitted campus complaints.</p></div><div className="record-count"><span className="live-dot" /> {complaints.length} records</div></div>
            <div className="toolbar">
              <div className="search-box"><Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search complaints..." /><kbd>⌕</kbd></div>
              <div className="filter-control"><Filter size={16} /><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">{statuses.map((s) => <option key={s}>{s}</option>)}</select><ChevronDown size={14} /></div>
              <div className="filter-control"><select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label="Filter by category"><option value="All">All categories</option>{categories.map((c) => <option key={c}>{c}</option>)}</select><ChevronDown size={14} /></div>
            </div>

            <div className="table-responsive">
              <table className="table complaint-table align-middle mb-0">
                <thead><tr><th>COMPLAINT</th><th>CATEGORY</th><th>LOCATION</th><th>DATE SUBMITTED</th><th>STATUS</th><th className="text-end">ACTIONS</th></tr></thead>
                <tbody>
                  {loading ? <tr><td colSpan={6}><div className="state-message"><span className="spinner-border spinner-border-sm" /> Loading complaints...</div></td></tr>
                  : complaints.length === 0 ? <tr><td colSpan={6}><div className="empty-state"><div><ClipboardList size={25} /></div><strong>No complaints found</strong><p>{search || statusFilter !== "All" || categoryFilter !== "All" ? "Try changing your search or filters." : "Your complaint records will appear here once submitted."}</p><button className="btn btn-primary primary-button" onClick={openCreate}><Plus size={16} /> Submit first complaint</button></div></td></tr>
                  : complaints.map((item) => <tr key={item._id}>
                    <td><div className="complaint-title">{item.title}</div><div className="complaint-desc">{item.description}</div></td>
                    <td><span className="category-pill">{item.category}</span></td>
                    <td><span className="location-cell"><MapPin size={14} />{item.location || "Not specified"}</span></td>
                    <td><span className="date-cell"><CalendarDays size={14} />{formatDate(item.createdAt)}</span></td>
                    <td><select className={`status-select ${item.status.toLowerCase().replace(" ", "-")}`} value={item.status} onChange={(e) => void quickStatus(item, e.target.value as ComplaintStatus)} aria-label={`Change status for ${item.title}`}>{statuses.slice(1).map((s) => <option key={s}>{s}</option>)}</select></td>
                    <td><div className="action-buttons"><button className="action-btn edit" title="Edit complaint" onClick={() => openEdit(item)}><Pencil size={15} /></button><button className="action-btn delete" title="Delete complaint" onClick={() => void deleteComplaint(item)}><Trash2 size={15} /></button></div></td>
                  </tr>)}
                </tbody>
              </table>
            </div>
           <div className="table-footer">
            <span>
              Showing <strong>{complaints.length}</strong> complaint
                {complaints.length === 1 ? "" : "s"}
              </span>
          </div>
          </section>
          <footer className="page-footer">© {new Date().getFullYear()} CampusCare <span>•</span> College Complaint Management System</footer>
        </div>
      </main>
      {formOpen && <ComplaintForm initial={editing} onClose={() => { setFormOpen(false); setEditing(null); }} onSave={saveComplaint} />}
    </div>
  );
}

function StatCard({ label, value, icon, tone, note }: { label: string; value: number; icon: React.ReactNode; tone: string; note: string }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className={`stat-icon ${tone}`}>{icon}</div></div><div className="stat-value">{value.toString().padStart(2, "0")}</div><div className="stat-note">{note}</div></div>;
}

export default App;
