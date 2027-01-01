import React, { useEffect, useState } from "react";
import {
  MapPin, Search, Menu, X, ArrowRight, Lightbulb,
  Trash2, Construction, Droplets, CheckCircle, Clock,
  AlertCircle, Users, TrendingUp, ShieldCheck,
  MessageSquare, Building2, ImagePlus, LayoutDashboard,
  ClipboardList, RefreshCw, ArrowLeft, Lock, Mail,
  Eye, EyeOff
} from "lucide-react";

import { supabase } from "./supabase";
import ComplaintMap from "./ComplaintMap";
import LocationPicker from "./LocationPicker";
import "./App.css";

const categories = [
  {
    name: "Road & Potholes",
    description: "Report damaged roads and potholes.",
    icon: Construction,
  },
  {
    name: "Garbage & Sanitation",
    description: "Report garbage and cleanliness issues.",
    icon: Trash2,
  },
  {
    name: "Streetlights",
    description: "Report broken or non-working lights.",
    icon: Lightbulb,
  },
  {
    name: "Water & Drainage",
    description: "Report water supply and drainage problems.",
    icon: Droplets,
  },
];

// Convert Supabase database records into the format used by the website.
async function convertComplaint(row) {
  let image = "";

  if (row.image_url) {
    const { data, error } = await supabase.storage
      .from("complaint-images")
      .createSignedUrl(row.image_url, 3600);

    if (!error && data) {
      image = data.signedUrl;
    }
  }

  const updates = (row.complaint_updates || [])
    .map(update => ({
      message: update.message,
      createdAt: update.created_at,
    }))
    .sort(
      (a, b) =>
        new Date(a.createdAt) - new Date(b.createdAt)
    );

  return {
    id: row.id,
    title: row.title,
    category: row.category,
    location: row.location,
    description: row.description,
    image,
    latitude: row.latitude,
    longitude: row.longitude,
    status: row.status,
    createdAt: row.created_at,
    updates,
  };
}

// ADMIN LOGIN
function AdminLogin({ onLogin, onBack }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    if (data.session) {
      onLogin();
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="login-logo">
          <Building2 size={32} />
        </div>

        <span className="section-tag">NAGARSATHI ADMIN</span>
        <h1>Welcome Back!</h1>
        <p>Sign in to manage community complaints.</p>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>

          <div className="login-input">
            <Mail size={19} />
            <input
              type="email"
              placeholder="Enter admin email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          <label>Password</label>

          <div className="login-input">
            <Lock size={19} />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter admin password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          {error && <p className="login-error">{error}</p>}

          <button
            type="submit"
            className="primary-btn login-submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Login to Dashboard"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="demo-credentials">
          <strong>Admin authentication</strong>
          <p>Use the email and password registered in Supabase Authentication.</p>
          <small>
            Admin access is controlled by Supabase authentication and database policies.
          </small>
        </div>

        <button className="login-back-btn" onClick={onBack}>
          Back to NagarSathi Website
        </button>
      </div>
    </div>
  );
}

// ADMIN DASHBOARD
function AdminDashboard({
  complaints,
  onStatusChange,
  onAddUpdate,
  onBack,
}) {
  const [adminSearch, setAdminSearch] = useState("");
  const [updateDrafts, setUpdateDrafts] = useState({});
  const [adminCategory, setAdminCategory] = useState("All");
  const [adminStatus, setAdminStatus] = useState("All");

  const total = complaints.length;
  const pending = complaints.filter(c => c.status === "Submitted").length;
  const progress = complaints.filter(c => c.status === "In Progress").length;
  const resolved = complaints.filter(c => c.status === "Resolved").length;

  const filteredAdminComplaints = complaints.filter(complaint => {
    const search = adminSearch.toLowerCase().trim();

    const matchesSearch =
      complaint.title.toLowerCase().includes(search) ||
      complaint.id.toLowerCase().includes(search) ||
      (complaint.location || "").toLowerCase().includes(search);

    const matchesCategory =
      adminCategory === "All" ||
      complaint.category === adminCategory;

    const matchesStatus =
      adminStatus === "All" ||
      complaint.status === adminStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const clearFilters = () => {
    setAdminSearch("");
    setAdminCategory("All");
    setAdminStatus("All");
  };

  const submitUpdate = async (complaintId) => {
    const message = (updateDrafts[complaintId] || "").trim();

    if (!message) {
      alert("Please write an update first.");
      return;
    }

    const success = await onAddUpdate(complaintId, message);

    if (success) {
      setUpdateDrafts(previous => ({
        ...previous,
        [complaintId]: "",
      }));
    }
  };

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <div>
          <span className="section-tag">NAGARSATHI ADMIN</span>
          <h1>Admin Dashboard</h1>
          <p>Manage and monitor community complaints.</p>
        </div>

        <button className="secondary-btn" onClick={onBack}>
          <ArrowLeft size={17} /> Back to Website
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

          <span>
            {filteredAdminComplaints.length} of {total} reports
          </span>
        </div>

        <div className="search-area">
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search by ID, title or location..."
              value={adminSearch}
              onChange={e => setAdminSearch(e.target.value)}
            />
          </div>

          <select
            className="filter-select"
            value={adminCategory}
            onChange={e => setAdminCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map(category => (
              <option key={category.name} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={adminStatus}
            onChange={e => setAdminStatus(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

          <button
            type="button"
            className="secondary-btn"
            onClick={clearFilters}
          >
            <RefreshCw size={16} /> Clear Filters
          </button>
        </div>

        {filteredAdminComplaints.length === 0 ? (
          <div className="empty-state">
            <Search size={30} />
            <h3>No complaints found</h3>
            <p>Try changing your search or filters.</p>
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
                {filteredAdminComplaints.map(complaint => (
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

                      <p className="admin-description">
                        {complaint.description}
                      </p>

                      <div className="admin-update-area">
                        <strong>Progress updates</strong>

                        {(complaint.updates || []).length > 0 ? (
                          <ul className="admin-update-list">
                            {complaint.updates.map((update, index) => (
                              <li key={`${complaint.id}-update-${index}`}>
                                <span>{update.message}</span>
                                <small>
                                  {update.createdAt
                                    ? new Date(update.createdAt).toLocaleString()
                                    : "Earlier update"}
                                </small>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <small className="no-updates">
                            No updates added yet.
                          </small>
                        )}

                        <textarea
                          className="admin-update-input"
                          rows="2"
                          placeholder="Write a progress update..."
                          value={updateDrafts[complaint.id] || ""}
                          onChange={e =>
                            setUpdateDrafts(previous => ({
                              ...previous,
                              [complaint.id]: e.target.value,
                            }))
                          }
                        />

                        <button
                          type="button"
                          className="secondary-btn admin-add-update-btn"
                          onClick={() => submitUpdate(complaint.id)}
                        >
                          <MessageSquare size={15} /> Add Update
                        </button>
                      </div>
                    </td>

                    <td>
                      <MapPin size={14} /> {complaint.location}
                    </td>

                    <td>{complaint.category}</td>

                    <td>
                      <select
                        className="admin-status-select"
                        value={complaint.status}
                        onChange={e =>
                          onStatusChange(complaint.id, e.target.value)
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
        NagarSathi is an independent civic-tech prototype, not an official government administration system.
      </p>
    </div>
  );
}

// MAIN WEBSITE
function App() {
  const [complaints, setComplaints] = useState([]);
  const [loadingComplaints, setLoadingComplaints] = useState(true);
  const [complaintError, setComplaintError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);

  const [selectedImage, setSelectedImage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    category: "Road & Potholes",
    location: "",
    description: "",
  });

  // Load complaints from Supabase.
  const loadComplaints = async () => {
    setLoadingComplaints(true);
    setComplaintError("");

    const { data, error } = await supabase
      .from("complaints")
      .select("*, complaint_updates(*)")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Complaint loading error:", error);
      setComplaintError(error.message);
      setLoadingComplaints(false);
      return;
    }

    try {
      const converted = await Promise.all(
        (data || []).map(row => convertComplaint(row))
      );

      setComplaints(converted);
    } catch (err) {
      console.error("Complaint conversion error:", err);
      setComplaintError("Unable to display complaints. Please refresh.");
    }

    setLoadingComplaints(false);
  };

  // Load data and restore an existing admin session.
  useEffect(() => {
    loadComplaints();

    let subscription;

    const setupAuth = async () => {
      const { data } = await supabase.auth.getSession();

      if (data.session) {
        setAdminLoggedIn(true);
      }

      const authListener = supabase.auth.onAuthStateChange(
        (_event, session) => {
          setAdminLoggedIn(Boolean(session));
        }
      );

      subscription = authListener.data.subscription;
    };

    setupAuth();

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const handleInputChange = e => {
    const { name, value } = e.target;

    setFormData(previous => ({
      ...previous,
      [name]: value,
    }));
  };

  // Validate and preview an image.
  const handleImageChange = e => {
    const file = e.target.files[0];

    if (!file) return;

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    ) {
      alert("Please select a JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      alert("Please select an image smaller than 1 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setSelectedImage(reader.result);
      setSelectedFile(file);
    };

    reader.onerror = () => alert("Unable to read this image.");

    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setSelectedImage("");
    setSelectedFile(null);

    const input = document.getElementById("complaint-image");

    if (input) input.value = "";
  };

  // Upload photo to Supabase Storage.
  const uploadComplaintImage = async (complaintId) => {
    if (!selectedFile) return null;

    const safeFileName = selectedFile.name.replace(
      /[^a-zA-Z0-9._-]/g,
      "_"
    );

    const filePath =
      `${complaintId}/${Date.now()}-${safeFileName}`;

    const { error } = await supabase.storage
      .from("complaint-images")
      .upload(filePath, selectedFile, {
        contentType: selectedFile.type,
        upsert: false,
      });

    if (error) {
      throw error;
    }

    return filePath;
  };

  // Submit a complaint to Supabase.
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    setSubmitting(true);

    const complaintId =
      "NS-" + Date.now().toString().slice(-6);

    let imagePath = null;

    try {
      if (selectedFile) {
        imagePath = await uploadComplaintImage(complaintId);
      }

      const newComplaint = {
        id: complaintId,
        title: formData.title.trim(),
        category: formData.category,
        location: formData.location.trim(),
        description: formData.description.trim(),
        image_url: imagePath,
        latitude: selectedLocation?.latitude ?? null,
        longitude: selectedLocation?.longitude ?? null,
        status: "Submitted",
      };

      const { error: insertError } = await supabase
        .from("complaints")
        .insert([newComplaint]);

      if (insertError) {
        throw insertError;
      }

      const { error: updateError } = await supabase
        .from("complaint_updates")
        .insert([
          {
            complaint_id: complaintId,
            message: "Complaint submitted.",
          },
        ]);

      if (updateError) {
        console.error("Initial update error:", updateError);
        alert(
          "Your complaint was saved, but its initial timeline update could not be added."
        );
      } else {
        alert("Your complaint has been submitted successfully!");
      }

      setFormData({
        title: "",
        category: "Road & Potholes",
        location: "",
        description: "",
      });

      setSelectedImage("");
      setSelectedFile(null);
      setSelectedLocation(null);
      setShowForm(false);

      const input = document.getElementById("complaint-image");
      if (input) input.value = "";

      await loadComplaints();
    } catch (error) {
      console.error("Complaint submission error:", error);

      alert(
        "Unable to submit your complaint: " +
        (error.message || "Please try again.")
      );

      // Remove an uploaded image if saving the complaint failed.
      if (imagePath) {
        await supabase.storage
          .from("complaint-images")
          .remove([imagePath]);
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Update complaint status in Supabase.
  const handleStatusChange = async (complaintId, newStatus) => {
    const complaint = complaints.find(c => c.id === complaintId);

    if (!complaint || complaint.status === newStatus) return;

    const { error } = await supabase
      .from("complaints")
      .update({ status: newStatus })
      .eq("id", complaintId);

    if (error) {
      console.error("Status update error:", error);
      alert("Unable to update status: " + error.message);
      return;
    }

    const { error: updateError } = await supabase
      .from("complaint_updates")
      .insert([
        {
          complaint_id: complaintId,
          message: `Status changed to ${newStatus}.`,
        },
      ]);

    if (updateError) {
      alert(
        "Status changed, but the timeline update failed: " +
        updateError.message
      );
    }

    await loadComplaints();
  };

  // Add an admin progress update.
  const handleAddUpdate = async (complaintId, message) => {
    const { error } = await supabase
      .from("complaint_updates")
      .insert([
        {
          complaint_id: complaintId,
          message,
        },
      ]);

    if (error) {
      console.error("Progress update error:", error);
      alert("Unable to add update: " + error.message);
      return false;
    }

    await loadComplaints();
    return true;
  };

  const handleAdminBack = async () => {
    await supabase.auth.signOut();
    setAdminLoggedIn(false);
    setShowAdmin(false);
  };

  const openReportForm = (category = "Road & Potholes") => {
    setFormData(previous => ({
      ...previous,
      category,
    }));

    setSelectedImage("");
    setSelectedFile(null);
    setSelectedLocation(null);
    setShowForm(true);
  };

  const filteredComplaints = complaints.filter(complaint => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      complaint.title.toLowerCase().includes(search) ||
      complaint.id.toLowerCase().includes(search) ||
      (complaint.location || "").toLowerCase().includes(search);

    const matchesCategory =
      selectedCategory === "All" ||
      complaint.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const resolvedCount = complaints.filter(
    c => c.status === "Resolved"
  ).length;

  const getStatusIcon = status => {
    if (status === "Resolved") return <CheckCircle size={16} />;
    if (status === "In Progress") return <Clock size={16} />;

    return <AlertCircle size={16} />;
  };

  // ADMIN LOGIN
  if (showAdmin && !adminLoggedIn) {
    return (
      <AdminLogin
        onLogin={() => setAdminLoggedIn(true)}
        onBack={() => setShowAdmin(false)}
      />
    );
  }

  // ADMIN DASHBOARD
  if (showAdmin && adminLoggedIn) {
    return (
      <AdminDashboard
        complaints={complaints}
        onStatusChange={handleStatusChange}
        onAddUpdate={handleAddUpdate}
        onBack={handleAdminBack}
      />
    );
  }

  return (
    <div className="app">
      <nav className="navbar">
        <a href="#home" className="logo">
          <span className="logo-icon">
            <Building2 size={24} />
          </span>
          NagarSathi
        </a>

        <div className={`nav-links ${menuOpen ? "active" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#categories" onClick={() => setMenuOpen(false)}>Categories</a>
          <a href="#complaints" onClick={() => setMenuOpen(false)}>Track Issues</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
        </div>

        <button
          className="primary-btn nav-btn"
          onClick={() => openReportForm()}
        >
          Report an Issue <ArrowRight size={17} />
        </button>

        <button
          className="secondary-btn"
          onClick={() => setShowAdmin(true)}
        >
          <LayoutDashboard size={17} /> Admin Dashboard
        </button>

        <button
          className="menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </nav>

      {/* HERO SECTION */}
      <section className="hero" id="home">
        <div className="hero-content">
          <div className="hero-tag">
            <MapPin size={15} /> YOUR CITY, YOUR VOICE
          </div>

          <h1>
            Building a Better City,<span> Together.</span>
          </h1>

          <p>
            Report civic issues, track their progress, and help make your
            neighbourhood cleaner, safer, and smarter.
          </p>

          <div className="hero-buttons">
            <button
              className="primary-btn"
              onClick={() => openReportForm()}
            >
              Report an Issue <ArrowRight size={18} />
            </button>

            <a href="#complaints" className="secondary-btn">
              Track Complaints
            </a>
          </div>

          <div className="hero-note">
            <ShieldCheck size={18} />
            Community-focused civic-tech prototype
          </div>
        </div>

        <div className="hero-visual">
          <div className="city-card">
            <div className="city-top">
              <span>Community Overview</span>
              <MapPin size={20} />
            </div>

            <div className="city-illustration">
              <div className="sun"></div>
              <div className="building building-one"></div>
              <div className="building building-two"></div>
              <div className="building building-three"></div>
              <div className="road"></div>
              <div className="tree tree-one"></div>
              <div className="tree tree-two"></div>
            </div>

            <div className="city-bottom">
              <div>
                <strong>{complaints.length}</strong>
                <span>Total Reports</span>
              </div>

              <div>
                <strong>{resolvedCount}</strong>
                <span>Resolved</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="stats">
        <div className="stat-item">
          <Users size={25} />
          <div>
            <h2>Community</h2>
            <p>Powered by citizens</p>
          </div>
        </div>

        <div className="stat-item">
          <TrendingUp size={25} />
          <div>
            <h2>{complaints.length}</h2>
            <p>Total reports</p>
          </div>
        </div>

        <div className="stat-item">
          <CheckCircle size={25} />
          <div>
            <h2>{resolvedCount}</h2>
            <p>Resolved reports</p>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section categories-section" id="categories">
        <div className="section-heading">
          <span className="section-tag">REPORT AN ISSUE</span>
          <h2>What needs attention?</h2>
          <p>Select a category and help improve your neighbourhood.</p>
        </div>

        <div className="category-grid">
          {categories.map(category => {
            const Icon = category.icon;

            return (
              <button
                className="category-card"
                key={category.name}
                onClick={() => openReportForm(category.name)}
              >
                <span className="category-icon">
                  <Icon size={28} />
                </span>

                <h3>{category.name}</h3>
                <p>{category.description}</p>

                <span className="category-arrow">
                  Report issue <ArrowRight size={16} />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* PUBLIC COMPLAINT SEARCH */}
      <section className="section complaints-section" id="complaints">
        <div className="section-heading">
          <span className="section-tag">TRANSPARENCY & TRACKING</span>
          <h2>Recent Community Reports</h2>
          <p>Search and view reports submitted to NagarSathi.</p>
        </div>

        <div className="search-area">
          <div className="search-box">
            <Search size={20} />

            <input
              type="text"
              placeholder="Search by ID, title or location..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="filter-select"
          >
            <option value="All">All Categories</option>

            {categories.map(category => (
              <option key={category.name} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {loadingComplaints ? (
          <div className="empty-state">
            <RefreshCw size={28} />
            <h3>Loading reports...</h3>
            <p>Connecting to the NagarSathi database.</p>
          </div>
        ) : complaintError ? (
          <div className="empty-state">
            <AlertCircle size={30} />
            <h3>Unable to load reports</h3>
            <p>{complaintError}</p>
            <button
              className="secondary-btn"
              onClick={loadComplaints}
            >
              <RefreshCw size={16} /> Try Again
            </button>
          </div>
        ) : (
          <div className="complaint-list">
            {filteredComplaints.length > 0 ? (
              filteredComplaints.map(complaint => (
                <div
                  className="complaint-card clickable-complaint-card"
                  key={complaint.id}
                  onClick={() => setSelectedComplaint(complaint)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={e => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedComplaint(complaint);
                    }
                  }}
                >
                  <div className="complaint-info">
                    <span className="complaint-id">
                      {complaint.id}
                    </span>

                    <h3>{complaint.title}</h3>

                    <p>
                      <MapPin size={15} /> {complaint.location}
                    </p>

                    <span className="complaint-category">
                      {complaint.category}
                    </span>

                    {complaint.description && (
                      <p className="complaint-description">
                        {complaint.description}
                      </p>
                    )}

                    {complaint.image && (
                      <img
                        src={complaint.image}
                        alt={`Photo for ${complaint.title}`}
                        className="complaint-photo"
                      />
                    )}
                  </div>

                  <div
                    className={`status ${complaint.status
                      .toLowerCase()
                      .replace(" ", "-")}`}
                  >
                    {getStatusIcon(complaint.status)}
                    {complaint.status}
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <Search size={30} />
                <h3>No reports found</h3>
                <p>
                  {complaints.length === 0
                    ? "No complaints have been submitted yet. You can submit the first report."
                    : "Try another search term or category."}
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* INTERACTIVE COMPLAINT MAP */}
      <ComplaintMap complaints={complaints} />

      {/* ABOUT SECTION */}
      <section className="section about-section" id="about">
        <div className="about-icon">
          <MessageSquare size={35} />
        </div>

        <div className="about-content">
          <span className="section-tag">ABOUT NAGARSATHI</span>

          <h2>Small reports can create big changes.</h2>

          <p>
            NagarSathi is an independent civic-tech project prototype
            designed to demonstrate how technology can help citizens
            document local problems and follow their progress.
          </p>

          <p>
            This demo does not send complaints to government departments
            or represent an official government service.
          </p>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="cta-section">
        <h2>Have you noticed a problem in your area?</h2>
        <p>Make your voice count. Submit a report today.</p>

        <button
          className="primary-btn"
          onClick={() => openReportForm()}
        >
          Report an Issue <ArrowRight size={18} />
        </button>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <a href="#home" className="logo footer-logo">
          <Building2 size={23} /> NagarSathi
        </a>

        <p>
          An independent civic-tech prototype. Not an official government portal.
        </p>

        <span>© 2027 NagarSathi. Built for a better community.</span>
      </footer>

      {/* COMPLAINT DETAILS MODAL */}
      {selectedComplaint && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedComplaint(null)}
        >
          <div
            className="modal complaint-details-modal"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedComplaint(null)}
              aria-label="Close complaint details"
            >
              <X size={22} />
            </button>

            <span className="section-tag">COMPLAINT DETAILS</span>
            <h2>{selectedComplaint.title}</h2>

            <div className="details-meta">
              <span className="complaint-id">
                {selectedComplaint.id}
              </span>

              <span className={`status ${selectedComplaint.status
                .toLowerCase()
                .replace(" ", "-")}`}>
                {getStatusIcon(selectedComplaint.status)}
                {selectedComplaint.status}
              </span>
            </div>

            {selectedComplaint.image ? (
              <img
                src={selectedComplaint.image}
                alt={`Photo for ${selectedComplaint.title}`}
                className="details-complaint-image"
              />
            ) : (
              <div className="details-no-image">
                <ImagePlus size={28} />
                <span>No photo was attached to this report.</span>
              </div>
            )}

            <div className="details-information">
              <div>
                <strong>Category</strong>
                <p>{selectedComplaint.category}</p>
              </div>

              <div>
                <strong>Location</strong>
                <p>
                  <MapPin size={15} />{" "}
                  {selectedComplaint.location || "Location not provided"}
                </p>
              </div>

              <div>
                <strong>Description</strong>
                <p>
                  {selectedComplaint.description || "No description provided."}
                </p>
              </div>

              {selectedComplaint.latitude != null &&
                selectedComplaint.longitude != null && (
                  <div>
                    <strong>Map coordinates</strong>
                    <p>
                      {selectedComplaint.latitude}, {selectedComplaint.longitude}
                    </p>
                  </div>
                )}
            </div>

            <section className="complaint-timeline">
              <h3><Clock size={19} /> Complaint Updates</h3>

              {(selectedComplaint.updates || []).length > 0 ? (
                <div className="timeline-list">
                  {selectedComplaint.updates.map((update, index) => (
                    <div
                      className="timeline-item"
                      key={`${selectedComplaint.id}-timeline-${index}`}
                    >
                      <span className="timeline-dot" />
                      <div>
                        <p>{update.message}</p>
                        <small>
                          {update.createdAt
                            ? new Date(update.createdAt).toLocaleString()
                            : "Earlier update"}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="timeline-empty">
                  No progress updates have been added yet.
                </p>
              )}
            </section>

            <button
              className="primary-btn details-close-btn"
              onClick={() => setSelectedComplaint(null)}
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      {/* COMPLAINT FORM */}
      {showForm && (
        <div
          className="modal-overlay"
          onClick={() => !submitting && setShowForm(false)}
        >
          <div
            className="modal"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => !submitting && setShowForm(false)}
              disabled={submitting}
            >
              <X size={22} />
            </button>

            <span className="section-tag">NEW REPORT</span>
            <h2>Report a Civic Issue</h2>

            <p>
              Provide details about the problem in your neighbourhood.
            </p>

            <form onSubmit={handleSubmit}>
              <label>Issue Title</label>

              <input
                type="text"
                name="title"
                placeholder="Example: Pothole near school"
                value={formData.title}
                onChange={handleInputChange}
                required
              />

              <label>Category</label>

              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
              >
                {categories.map(category => (
                  <option key={category.name} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>

              <label>Location</label>

              <input
                type="text"
                name="location"
                placeholder="Select a location on the map or enter an area"
                value={formData.location}
                onChange={handleInputChange}
                required
              />

              <label>Select Issue Location on Map</label>

              <LocationPicker
                selectedLocation={selectedLocation}
                onLocationSelect={setSelectedLocation}
                onAddressFound={address =>
                  setFormData(previous => ({
                    ...previous,
                    location: address,
                  }))
                }
              />

              <label>Description</label>

              <textarea
                name="description"
                placeholder="Describe the issue..."
                value={formData.description}
                onChange={handleInputChange}
                rows="4"
                required
              />

              <label>Upload Issue Photo</label>

              <div className="photo-upload-area">
                <label
                  htmlFor="complaint-image"
                  className="photo-upload-button"
                >
                  <ImagePlus size={22} /> Choose a Photo
                </label>

                <input
                  id="complaint-image"
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={handleImageChange}
                  hidden
                />

                <p>JPG, PNG or WEBP. Maximum size: 1 MB.</p>
              </div>

              {selectedImage && (
                <div className="image-preview-container">
                  <p>Photo Preview:</p>

                  <img
                    src={selectedImage}
                    alt="Selected complaint"
                    className="image-preview"
                  />

                  <button
                    type="button"
                    className="remove-image-btn"
                    onClick={removeImage}
                  >
                    <X size={16} /> Remove Photo
                  </button>
                </div>
              )}

              <button
                type="submit"
                className="primary-btn submit-btn"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Report"}
                {!submitting && <ArrowRight size={18} />}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;