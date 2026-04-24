import { useEffect, useMemo, useState } from "react";
import api from "../api";
import { useAuth } from "../context/AuthContext.jsx";

const initialForm = {
  name: "",
  phone: "",
  email: "",
  company: "",
  source: "",
  status: "New",
  notes: ""
};

const statuses = ["New", "Contacted", "Interested", "Converted", "Lost"];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [leads, setLeads] = useState([]);
  const [allLeads, setAllLeads] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchLeads = async () => {
    setLoading(true);
    setError("");

    try {
      const [filteredResponse, allResponse] = await Promise.all([
        api.get("/leads", {
          params: {
            status: statusFilter,
            search
          }
        }),
        api.get("/leads")
      ]);
      setLeads(filteredResponse.data);
      setAllLeads(allResponse.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load sales leads.");
    } finally {
      setLoading(false);
    }
  };

  const fetchFilteredLeads = async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/leads", {
        params: {
          status: statusFilter,
          search
        }
      });
      setLeads(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load sales leads.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilteredLeads();
  }, [statusFilter, search]);

  useEffect(() => {
    fetchLeads();
  }, []);

  const stats = useMemo(() => {
    return {
      total: allLeads.length,
      new: allLeads.filter((lead) => lead.status === "New").length,
      contacted: allLeads.filter((lead) => lead.status === "Contacted").length,
      converted: allLeads.filter((lead) => lead.status === "Converted").length
    };
  }, [allLeads]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      if (editingId) {
        await api.put(`/leads/${editingId}`, form);
        setSuccess("Sales lead updated successfully.");
      } else {
        await api.post("/leads", form);
        setSuccess("Sales lead added successfully.");
      }

      setForm(initialForm);
      setEditingId(null);
      await fetchLeads();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save sales lead.");
    }
  };

  const editLead = (lead) => {
    setEditingId(lead._id);
    setForm({
      name: lead.name || "",
      phone: lead.phone || "",
      email: lead.email || "",
      company: lead.company || "",
      source: lead.source || "",
      status: lead.status || "New",
      notes: lead.notes || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteLead = async (leadId) => {
    const confirmed = window.confirm("Delete this sales lead?");
    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.delete(`/leads/${leadId}`);
      setSuccess("Sales lead deleted successfully.");
      await fetchLeads();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete sales lead.");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Sales CRM</p>
          <h1>Sales Lead Dashboard</h1>
          <p className="muted">Welcome back, {user?.name}</p>
        </div>
        <button className="secondary-button" onClick={logout}>
          Logout
        </button>
      </header>

      <section className="stats-grid" aria-label="Lead stats">
        <article className="stat-card">
          <span>Total Sales Leads</span>
          <strong>{stats.total}</strong>
        </article>
        <article className="stat-card">
          <span>New Sales Leads</span>
          <strong>{stats.new}</strong>
        </article>
        <article className="stat-card">
          <span>Contacted Sales Leads</span>
          <strong>{stats.contacted}</strong>
        </article>
        <article className="stat-card">
          <span>Converted Sales Leads</span>
          <strong>{stats.converted}</strong>
        </article>
      </section>

      {(error || success) && (
        <div className={`alert ${error ? "error" : "success"}`}>{error || success}</div>
      )}

      <section className="content-grid">
        <section className="panel">
          <div className="section-heading">
            <h2>{editingId ? "Edit Sales Lead" : "Add Sales Lead"}</h2>
          </div>

          <form className="form lead-form" onSubmit={handleSubmit}>
            <label>
              Name
              <input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
              />
            </label>
            <label>
              Phone
              <input
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                required
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </label>
            <label>
              Company
              <input
                value={form.company}
                onChange={(event) => setForm({ ...form, company: event.target.value })}
              />
            </label>
            <label>
              Source
              <input
                value={form.source}
                onChange={(event) => setForm({ ...form, source: event.target.value })}
                placeholder="Booth, referral, LinkedIn"
              />
            </label>
            <label>
              Status
              <select
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value })}
              >
                {statuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </label>
            <label className="full-width">
              Notes
              <textarea
                rows="4"
                value={form.notes}
                onChange={(event) => setForm({ ...form, notes: event.target.value })}
              />
            </label>

            <div className="form-actions">
              <button type="submit" className="primary-button">
                {editingId ? "Update Sales Lead" : "Add Sales Lead"}
              </button>
              {editingId && (
                <button type="button" className="secondary-button" onClick={cancelEdit}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="panel table-panel">
          <div className="section-heading table-heading">
            <div>
              <h2>Sales Leads</h2>
              <p className="muted">
                {loading ? "Loading sales leads..." : `${leads.length} sales leads shown`}
              </p>
            </div>
            <div className="filters">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email, phone"
              />
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option>All</option>
                {statuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Company</th>
                  <th>Source</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead._id}>
                    <td>
                      <strong>{lead.name}</strong>
                      {lead.notes && <span className="note-preview">{lead.notes}</span>}
                    </td>
                    <td>{lead.phone}</td>
                    <td>{lead.email || "-"}</td>
                    <td>{lead.company || "-"}</td>
                    <td>{lead.source || "-"}</td>
                    <td>
                      <span className={`status-pill status-${lead.status.toLowerCase()}`}>
                        {lead.status}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button className="table-button" onClick={() => editLead(lead)}>
                          Edit
                        </button>
                        <button className="table-button danger" onClick={() => deleteLead(lead._id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!loading && leads.length === 0 && (
                  <tr>
                    <td colSpan="7" className="empty-state">
                      No sales leads found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </main>
  );
}
