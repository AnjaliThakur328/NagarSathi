
import React from "react";
import {
  LayoutDashboard,
  ClipboardList,
  Clock,
  CheckCircle,
  RefreshCw,
  MapPin,
  ArrowLeft,
} from "lucide-react";

function AdminDashboard({ complaints, onStatusChange, onBack }) {
  const total = complaints.length;

  const pending = complaints.filter(
    (item) => item.status === "Submitted"
  ).length;

  const progress = complaints.filter(
    (item) => item.status === "In Progress"
  ).length;

  const resolved = complaints.filter(
    (item) => item.status === "Resolved"
  ).length;

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <div>
          <span className="section-tag">NAGARSATHI ADMIN</span>
          <h1>Admin Dashboard</h1>
          <p>Manage and monitor community complaints.</p>
        </div>

        <button className="secondary-btn" onClick={onBack}>
          <ArrowLeft size={17} />
          Back to Website
        </button>
      </header>

      <div className="admin-stats">
        <div className="admin-stat-card">
          <ClipboardList size={25} />
          <h2>{total}</h2>
          <p>Total Complaints</p>
        </div>

        <div className="admin-stat-card">
          <Clock size={25} />
          <h2>{pending}</h2>
          <p>Submitted</p>
        </div>

        <div className="admin-stat-card">
          <RefreshCw size={25} />
          <h2>{progress}</h2>
          <p>In Progress</p>
        </div>

        <div className="admin-stat-card">
          <CheckCircle size={25} />
          <h2>{resolved}</h2>
          <p>Resolved</p>
        </div>
      </div>

      <section className="admin-reports">
        <div className="admin-section-heading">
          <div>
            <LayoutDashboard size={22} />
            <h2>Manage Complaints</h2>
          </div>
          <span>{total} reports</span>
        </div>

        {complaints.length === 0 ? (
          <div className="empty-state">
            <ClipboardList size={30} />
            <h3>No complaints yet</h3>
            <p>Submitted reports will appear here.</p>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Complaint</th>
                  <th>Location</th>
                  <th>Category</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {complaints.map((complaint) => (
                  <tr key={complaint.id}>
                    <td>
                      <strong>{complaint.title}</strong>
                      <small>{complaint.id}</small>

                      {complaint.image && (
                        <img
                          src={complaint.image}
                          alt="Complaint"
                          className="admin-complaint-image"
                        />
                      )}

                      {complaint.description && (
                        <p className="admin-description">
                          {complaint.description}
                        </p>
                      )}
                    </td>

                    <td>
                      <MapPin size={14} />
                      {complaint.location}
                    </td>

                    <td>{complaint.category}</td>

                    <td>
                      <select
                        className="admin-status-select"
                        value={complaint.status}
                        onChange={(e) =>
                          onStatusChange(
                            complaint.id,
                            e.target.value
                          )
                        }
                      >
                        <option value="Submitted">Submitted</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="admin-demo-note">
        Demo dashboard only. Status changes are saved in this browser.
        This is not a secure or official government administration system.
      </p>
    </div>
  );
}

export default AdminDashboard;
