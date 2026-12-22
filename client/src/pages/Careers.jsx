import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowRightIcon,
  ClockIcon,
  CloseIcon,
  MapPinIcon,
  SearchIcon,
} from "../components/ui/Icons";
import "./InfoPages.css";
import "./Careers.css";

const OPEN_ROLES = [
  { id: 1, title: "Senior Frontend Developer", department: "Engineering", location: "Remote", type: "Full-time" },
  { id: 2, title: "Product Designer", department: "Design", location: "New York, NY", type: "Full-time" },
  { id: 3, title: "Customer Success Manager", department: "Support", location: "London, UK", type: "Full-time" },
  { id: 4, title: "Backend Engineer (Node.js)", department: "Engineering", location: "Remote", type: "Contract" },
  { id: 5, title: "Marketing Specialist", department: "Marketing", location: "San Francisco, CA", type: "Part-time" },
  { id: 6, title: "DevOps Engineer", department: "Engineering", location: "Remote", type: "Full-time" },
];

export default function Careers() {
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicationData, setApplicationData] = useState({ name: "", email: "", resume: null });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const departments = ["All", ...new Set(OPEN_ROLES.map((job) => job.department))];
  const remoteCount = OPEN_ROLES.filter((job) => job.location.toLowerCase() === "remote").length;

  const filteredJobs = OPEN_ROLES.filter((job) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      job.title.toLowerCase().includes(q) ||
      job.department.toLowerCase().includes(q) ||
      job.location.toLowerCase().includes(q);
    const matchesDept = departmentFilter === "All" || job.department === departmentFilter;
    return matchesSearch && matchesDept;
  });

  useEffect(() => {
    if (!selectedJob) return;
    const onKey = (e) => {
      if (e.key === "Escape" && !isSubmitting) setSelectedJob(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selectedJob, isSubmitting]);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      toast.success(`Application submitted for ${selectedJob.title}`);
      setIsSubmitting(false);
      setSelectedJob(null);
      setApplicationData({ name: "", email: "", resume: null });
    }, 900);
  };

  const resetFilters = () => {
    setSearchTerm("");
    setDepartmentFilter("All");
  };

  return (
    <div className="careers-container animate-fade-in">
      <nav className="info-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Careers</span>
      </nav>

      <header className="careers-hero">
        <div className="careers-hero-grid" aria-hidden="true" />
        <div className="careers-hero-inner">
          <span className="careers-eyebrow">Careers at WE_SELL</span>
          <h1>Join Our Team</h1>
          <p>
            We&apos;re on a mission to make modern e-commerce reliable and effortless. Build the future with us.
          </p>
        </div>

        <div className="careers-summary-strip" aria-label="Hiring overview">
          <div className="careers-summary-cell">
            <span className="careers-summary-value">{OPEN_ROLES.length}</span>
            <span className="careers-summary-label">Open Roles</span>
          </div>
          <div className="careers-summary-cell">
            <span className="careers-summary-value">{departments.length - 1}</span>
            <span className="careers-summary-label">Departments</span>
          </div>
          <div className="careers-summary-cell">
            <span className="careers-summary-value">{remoteCount}</span>
            <span className="careers-summary-label">Remote Friendly</span>
          </div>
        </div>
      </header>

      <div className="careers-controls">
        <div className="careers-dept-tabs" role="tablist" aria-label="Filter by department">
          {departments.map((dept) => {
            const active = departmentFilter === dept;
            return (
              <button
                key={dept}
                type="button"
                role="tab"
                aria-selected={active}
                className={`careers-tab ${active ? "active" : ""}`}
                onClick={() => setDepartmentFilter(dept)}
              >
                {dept === "All" ? "All Departments" : dept}
              </button>
            );
          })}
        </div>

        <div className="careers-search-box">
          <span className="careers-search-icon" aria-hidden="true">
            <SearchIcon size={16} />
          </span>
          <input
            type="search"
            placeholder="Search role or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search roles"
          />
        </div>
      </div>

      <section className="roles-board" aria-label="Open positions">
        <div className="roles-board-header">
          <span>Open Positions</span>
          <span className="roles-count-num">
            {filteredJobs.length} {filteredJobs.length === 1 ? "role" : "roles"}
          </span>
        </div>

        {filteredJobs.length > 0 ? (
          filteredJobs.map((job) => (
            <article key={job.id} className="role-row">
              <div className="role-row-main">
                <span className="role-dept-label">{job.department}</span>
                <h2 className="role-row-title">{job.title}</h2>
              </div>

              <div className="role-row-meta">
                <span className="role-meta-item">
                  <MapPinIcon size={15} /> {job.location}
                </span>
                <span className="role-meta-item">
                  <ClockIcon size={14} /> {job.type}
                </span>
              </div>

              <button
                type="button"
                className="btn btn-dark role-apply-btn"
                onClick={() => setSelectedJob(job)}
              >
                Apply Now <ArrowRightIcon size={15} />
              </button>
            </article>
          ))
        ) : (
          <div className="careers-empty">
            <h3>No matching roles found</h3>
            <p>Try clearing your search or selecting another department.</p>
            <button type="button" className="btn btn-secondary" onClick={resetFilters}>
              Clear filters
            </button>
          </div>
        )}
      </section>

      {selectedJob && (
        <div className="modal-overlay" onClick={() => !isSubmitting && setSelectedJob(null)}>
          <div
            className="modal-content"
            role="dialog"
            aria-modal="true"
            aria-labelledby="career-apply-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h3 className="modal-title" id="career-apply-title">
                  Apply for {selectedJob.title}
                </h3>
                <p style={{ fontSize: "0.84rem", color: "var(--text-muted)", margin: "0.2rem 0 0" }}>
                  {selectedJob.department} · {selectedJob.location} · {selectedJob.type}
                </p>
              </div>
              <button
                type="button"
                className="modal-close"
                disabled={isSubmitting}
                onClick={() => setSelectedJob(null)}
                aria-label="Close"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit}>
              <div className="form-group">
                <label htmlFor="career-name">Full Name</label>
                <input
                  id="career-name"
                  type="text"
                  required
                  value={applicationData.name}
                  onChange={(e) => setApplicationData({ ...applicationData, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="career-email">Email Address</label>
                <input
                  id="career-email"
                  type="email"
                  required
                  value={applicationData.email}
                  onChange={(e) => setApplicationData({ ...applicationData, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="career-resume">Resume / CV</label>
                <div className="file-upload">
                  <input
                    type="file"
                    id="career-resume"
                    style={{ display: "none" }}
                    onChange={(e) =>
                      setApplicationData({ ...applicationData, resume: e.target.files?.[0] || null })
                    }
                  />
                  <label htmlFor="career-resume" style={{ cursor: "pointer", margin: 0, display: "block" }}>
                    {applicationData.resume
                      ? applicationData.resume.name
                      : "Click to upload PDF or DOCX"}
                  </label>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={isSubmitting}
                  onClick={() => setSelectedJob(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting..." : "Submit Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}