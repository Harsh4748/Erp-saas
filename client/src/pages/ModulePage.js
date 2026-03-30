import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import Layout from "../components/Layout";

const STATUS_COLORS = {
  draft: "#6b7280",
  submitted: "#3b82f6",
  in_review: "#f59e0b",
  approved: "#10b981",
  rejected: "#ef4444",
  archived: "#9ca3af"
};

const PRIORITY_COLORS = {
  low: "#6b7280",
  medium: "#3b82f6",
  high: "#f59e0b",
  urgent: "#ef4444"
};

export default function ModulePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [module, setModule] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("list"); // list, create, edit, detail
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [filters, setFilters] = useState({ status: "", priority: "", search: "" });
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });

  // Form state
  const [formData, setFormData] = useState({});
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchModule();
    fetchRecords();
  }, [id, filters, pagination.page]);

  const fetchModule = async () => {
    try {
      const response = await API.get(`/modules/${id}`);
      setModule(response.data);
    } catch (error) {
      console.error("Failed to fetch module:", error);
    }
  };

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("page", pagination.page);
      params.append("limit", pagination.limit);
      if (filters.status) params.append("status", filters.status);
      if (filters.priority) params.append("priority", filters.priority);
      if (filters.search) params.append("search", filters.search);

      const response = await API.get(`/module-data/${id}?${params}`);
      setRecords(response.data.records);
      setPagination(prev => ({ ...prev, ...response.data.pagination }));
    } catch (error) {
      console.error("Failed to fetch records:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setFormData({});
    setFormErrors({});
    setSelectedRecord(null);
    setView("create");
  };

  const handleEdit = async (recordId) => {
    try {
      const response = await API.get(`/module-data/${id}/${recordId}`);
      setSelectedRecord(response.data);
      setFormData(response.data.data || {});
      setView("edit");
    } catch (error) {
      console.error("Failed to fetch record:", error);
    }
  };

  const handleViewDetail = async (recordId) => {
    try {
      const response = await API.get(`/module-data/${id}/${recordId}`);
      setSelectedRecord(response.data);
      setView("detail");
    } catch (error) {
      console.error("Failed to fetch record:", error);
    }
  };

  const handleDelete = async (recordId) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    
    try {
      await API.delete(`/module-data/${id}/${recordId}`);
      fetchRecords();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete record");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    const errors = {};
    module.fields.forEach(field => {
      if (field.required && !formData[field.key]) {
        errors[field.key] = `${field.label} is required`;
      }
    });

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      if (view === "create") {
        await API.post(`/module-data/${id}`, { data: formData });
      } else {
        await API.put(`/module-data/${id}/${selectedRecord._id}`, { data: formData });
      }
      setView("list");
      fetchRecords();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save record");
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (recordId, action) => {
    try {
      await API.post(`/module-data/${id}/${recordId}/approve`, { action });
      fetchRecords();
      setView("list");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update status");
    }
  };

  const renderField = (field, value, onChange, error) => {
    const commonProps = {
      id: field.key,
      value: value || "",
      onChange: (e) => onChange(field.key, e.target.value),
      placeholder: field.placeholder,
      style: {
        width: "100%",
        padding: "10px",
        border: error ? "1px solid #ef4444" : "1px solid #d1d5db",
        borderRadius: "6px",
        fontSize: "14px"
      }
    };

    switch (field.type) {
      case "textarea":
        return <textarea {...commonProps} rows={4} />;
      case "select":
        return (
          <select {...commonProps}>
            <option value="">Select {field.label}</option>
            {field.options?.map((opt, i) => (
              <option key={i} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        );
      case "multiselect":
        return (
          <select {...commonProps} multiple style={{ height: "100px" }}>
            {field.options?.map((opt, i) => (
              <option key={i} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        );
      case "checkbox":
        return (
          <input
            type="checkbox"
            checked={value || false}
            onChange={(e) => onChange(field.key, e.target.checked)}
          />
        );
      case "date":
        return <input type="date" {...commonProps} />;
      case "datetime":
        return <input type="datetime-local" {...commonProps} />;
      case "number":
      case "currency":
        return <input type="number" {...commonProps} />;
      case "email":
        return <input type="email" {...commonProps} />;
      case "phone":
        return <input type="tel" {...commonProps} />;
      case "url":
        return <input type="url" {...commonProps} />;
      default:
        return <input type="text" {...commonProps} />;
    }
  };

  // List View
  if (view === "list") {
    return (
      <Layout>
        <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <div>
              <button onClick={() => navigate(-1)} style={{ marginBottom: "8px", color: "#6b7280", background: "none", border: "none", cursor: "pointer" }}>
                ← Back
              </button>
              <h1 style={{ fontSize: "24px", fontWeight: "bold", display: "flex", alignItems: "center", gap: "12px" }}>
                <span style={{ fontSize: "32px" }}>{module?.icon || "📦"}</span>
                {module?.name || "Loading..."}
              </h1>
              {module?.description && (
                <p style={{ color: "#6b7280", marginTop: "4px" }}>{module.description}</p>
              )}
            </div>
            <button
              onClick={handleCreate}
              style={{
                padding: "12px 24px",
                backgroundColor: "#10b981",
                color: "white",
                border: "none",
                borderRadius: "8px",
                fontWeight: "600",
                cursor: "pointer"
              }}
            >
              + New {module?.name?.slice(0, -1) || "Record"}
            </button>
          </div>

          {/* Filters */}
          <div style={{ display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap" }}>
            <input
              type="text"
              placeholder="Search records..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              style={{ padding: "10px", border: "1px solid #d1d5db", borderRadius: "6px", flex: "1", minWidth: "200px" }}
            />
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              style={{ padding: "10px", border: "1px solid #d1d5db", borderRadius: "6px" }}
            >
              <option value="">All Status</option>
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="in_review">In Review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
            <select
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
              style={{ padding: "10px", border: "1px solid #d1d5db", borderRadius: "6px" }}
            >
              <option value="">All Priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          {/* Records Table */}
          <div style={{ backgroundColor: "white", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead style={{ backgroundColor: "#f9fafb", borderBottom: "1px solid #e5e7eb" }}>
                <tr>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: "600", color: "#374151" }}>ID</th>
                  {module?.fields?.slice(0, 3).map(field => (
                    <th key={field.key} style={{ padding: "12px 16px", textAlign: "left", fontWeight: "600", color: "#374151" }}>
                      {field.label}
                    </th>
                  ))}
                  <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: "600", color: "#374151" }}>Status</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: "600", color: "#374151" }}>Priority</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: "600", color: "#374151" }}>Created</th>
                  <th style={{ padding: "12px 16px", textAlign: "right", fontWeight: "600", color: "#374151" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="10" style={{ padding: "40px", textAlign: "center" }}>Loading...</td></tr>
                ) : records.length === 0 ? (
                  <tr><td colSpan="10" style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>No records found</td></tr>
                ) : (
                  records.map((record, index) => (
                    <tr key={record._id} style={{ borderBottom: "1px solid #e5e7eb", cursor: "pointer" }} onClick={() => handleViewDetail(record._id)}>
                      <td style={{ padding: "12px 16px" }}>#{index + 1 + (pagination.page - 1) * pagination.limit}</td>
                      {module?.fields?.slice(0, 3).map(field => (
                        <td key={field.key} style={{ padding: "12px 16px", maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {record.data?.[field.key] || "-"}
                        </td>
                      ))}
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{ 
                          padding: "4px 8px", 
                          borderRadius: "4px", 
                          fontSize: "12px", 
                          fontWeight: "500",
                          backgroundColor: STATUS_COLORS[record.status] + "20",
                          color: STATUS_COLORS[record.status]
                        }}>
                          {record.status}
                        </span>
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{ 
                          padding: "4px 8px", 
                          borderRadius: "4px", 
                          fontSize: "12px", 
                          fontWeight: "500",
                          backgroundColor: PRIORITY_COLORS[record.priority] + "20",
                          color: PRIORITY_COLORS[record.priority]
                        }}>
                          {record.priority}
                        </span>
                      </td>
                      <td style={{ padding: "12px 16px", color: "#6b7280", fontSize: "14px" }}>
                        {new Date(record.createdAt).toLocaleDateString()}
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }} onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => handleEdit(record._id)} style={{ marginRight: "8px", color: "#3b82f6", background: "none", border: "none", cursor: "pointer" }}>Edit</button>
                        <button onClick={() => handleDelete(record._id)} style={{ color: "#ef4444", background: "none", border: "none", cursor: "pointer" }}>Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginTop: "20px" }}>
              <button
                onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                disabled={pagination.page === 1}
                style={{ padding: "8px 16px", border: "1px solid #d1d5db", borderRadius: "6px", cursor: "pointer" }}
              >
                Previous
              </button>
              <span style={{ padding: "8px 16px" }}>Page {pagination.page} of {pagination.pages}</span>
              <button
                onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                disabled={pagination.page === pagination.pages}
                style={{ padding: "8px 16px", border: "1px solid #d1d5db", borderRadius: "6px", cursor: "pointer" }}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </Layout>
    );
  }

  // Create/Edit Form
  if (view === "create" || view === "edit") {
    return (
      <Layout>
        <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
          <button onClick={() => setView("list")} style={{ marginBottom: "16px", color: "#6b7280", background: "none", border: "none", cursor: "pointer" }}>
            ← Back to Records
          </button>
          
          <h1 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "24px" }}>
            {view === "create" ? "Create New" : "Edit"} {module?.name?.slice(0, -1) || "Record"}
          </h1>

          <form onSubmit={handleSubmit} style={{ backgroundColor: "white", padding: "24px", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
            {module?.fields?.map(field => (
              <div key={field.key} style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", marginBottom: "6px", fontWeight: "500", color: "#374151" }}>
                  {field.label} {field.required && <span style={{ color: "#ef4444" }}>*</span>}
                </label>
                {renderField(field, formData[field.key], (key, value) => setFormData({ ...formData, [key]: value }), formErrors[field.key])}
                {field.helpText && <p style={{ marginTop: "4px", fontSize: "12px", color: "#6b7280" }}>{field.helpText}</p>}
                {formErrors[field.key] && <p style={{ marginTop: "4px", fontSize: "12px", color: "#ef4444" }}>{formErrors[field.key]}</p>}
              </div>
            ))}

            <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  flex: 1,
                  padding: "12px",
                  backgroundColor: submitting ? "#9ca3af" : "#10b981",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  fontWeight: "600",
                  cursor: submitting ? "not-allowed" : "pointer"
                }}
              >
                {submitting ? "Saving..." : view === "create" ? "Create Record" : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={() => setView("list")}
                style={{
                  flex: 1,
                  padding: "12px",
                  backgroundColor: "white",
                  color: "#374151",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontWeight: "600",
                  cursor: "pointer"
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </Layout>
    );
  }

  // Detail View
  if (view === "detail" && selectedRecord) {
    return (
      <Layout>
        <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
          <button onClick={() => setView("list")} style={{ marginBottom: "16px", color: "#6b7280", background: "none", border: "none", cursor: "pointer" }}>
            ← Back to Records
          </button>

          <div style={{ backgroundColor: "white", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "24px" }}>
              <div>
                <h1 style={{ fontSize: "24px", fontWeight: "bold" }}>{module?.name?.slice(0, -1) || "Record"} Details</h1>
                <p style={{ color: "#6b7280", marginTop: "4px" }}>ID: {selectedRecord._id}</p>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <span style={{ padding: "6px 12px", borderRadius: "6px", backgroundColor: STATUS_COLORS[selectedRecord.status] + "20", color: STATUS_COLORS[selectedRecord.status], fontWeight: "500" }}>
                  {selectedRecord.status}
                </span>
                <span style={{ padding: "6px 12px", borderRadius: "6px", backgroundColor: PRIORITY_COLORS[selectedRecord.priority] + "20", color: PRIORITY_COLORS[selectedRecord.priority], fontWeight: "500" }}>
                  {selectedRecord.priority}
                </span>
              </div>
            </div>

            {/* Data Fields */}
            <div style={{ display: "grid", gap: "16px", marginBottom: "24px" }}>
              {module?.fields?.map(field => (
                <div key={field.key} style={{ display: "flex", borderBottom: "1px solid #e5e7eb", paddingBottom: "12px" }}>
                  <div style={{ width: "200px", fontWeight: "500", color: "#6b7280" }}>{field.label}</div>
                  <div style={{ flex: 1, color: "#1f2937" }}>{selectedRecord.data?.[field.key] || "-"}</div>
                </div>
              ))}
            </div>

            {/* Metadata */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", padding: "16px", backgroundColor: "#f9fafb", borderRadius: "8px", marginBottom: "24px" }}>
              <div>
                <div style={{ fontSize: "12px", color: "#6b7280" }}>Created By</div>
                <div style={{ fontWeight: "500" }}>{selectedRecord.createdBy?.name || "-"}</div>
              </div>
              <div>
                <div style={{ fontSize: "12px", color: "#6b7280" }}>Created At</div>
                <div style={{ fontWeight: "500" }}>{new Date(selectedRecord.createdAt).toLocaleString()}</div>
              </div>
              <div>
                <div style={{ fontSize: "12px", color: "#6b7280" }}>Assigned To</div>
                <div style={{ fontWeight: "500" }}>{selectedRecord.assignedTo?.name || "-"}</div>
              </div>
              <div>
                <div style={{ fontSize: "12px", color: "#6b7280" }}>Last Updated</div>
                <div style={{ fontWeight: "500" }}>{new Date(selectedRecord.updatedAt).toLocaleString()}</div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={() => handleEdit(selectedRecord._id)} style={{ padding: "10px 20px", backgroundColor: "#3b82f6", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "500" }}>Edit</button>
              {selectedRecord.status === "submitted" && module?.defaultPermissions?.canApprove && (
                <>
                  <button onClick={() => handleApprove(selectedRecord._id, "approve")} style={{ padding: "10px 20px", backgroundColor: "#10b981", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "500" }}>Approve</button>
                  <button onClick={() => handleApprove(selectedRecord._id, "reject")} style={{ padding: "10px 20px", backgroundColor: "#ef4444", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "500" }}>Reject</button>
                </>
              )}
              <button onClick={() => handleDelete(selectedRecord._id)} style={{ padding: "10px 20px", backgroundColor: "white", color: "#ef4444", border: "1px solid #ef4444", borderRadius: "6px", cursor: "pointer", fontWeight: "500" }}>Delete</button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return <div>Loading...</div>;
}

