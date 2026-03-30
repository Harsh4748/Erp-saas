import React, { useState, useEffect } from "react";
import API from "../services/api";
import Layout from "../components/Layout";

export default function ReportsPage() {
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState("");
  const [fields, setFields] = useState([]);
  const [reportConfig, setReportConfig] = useState({
    fields: [],
    filters: {},
    groupBy: "",
    aggregate: "",
    startDate: "",
    endDate: "",
    sortBy: "createdAt",
    sortOrder: "desc"
  });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    fetchModules();
  }, []);

  useEffect(() => {
    if (selectedModule) {
      const module = modules.find(m => m._id === selectedModule);
      if (module) {
        setFields(module.fields || []);
        fetchAnalytics(selectedModule);
      }
    }
  }, [selectedModule, modules]);

  const fetchModules = async () => {
    try {
      const response = await API.get("/modules");
      setModules(response.data);
      if (response.data.length > 0) {
        setSelectedModule(response.data[0]._id);
      }
    } catch (error) {
      console.error("Failed to fetch modules:", error);
    }
  };

  const fetchAnalytics = async (moduleId) => {
    try {
      const response = await API.get(`/reports/analytics/${moduleId}?days=30`);
      setAnalytics(response.data);
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
    }
  };

  const generateReport = async () => {
    if (!selectedModule) return;
    
    setLoading(true);
    try {
      const response = await API.post("/reports/generate", {
        moduleId: selectedModule,
        ...reportConfig
      });
      setResults(response.data);
    } catch (error) {
      console.error("Failed to generate report:", error);
      alert(error.response?.data?.message || "Failed to generate report");
    } finally {
      setLoading(false);
    }
  };

  const exportData = async (format) => {
    if (!selectedModule) return;
    
    try {
      const response = await API.post("/reports/export", {
        moduleId: selectedModule,
        format,
        filters: reportConfig.filters
      }, {
        responseType: format === "csv" ? "blob" : "json"
      });

      if (format === "csv") {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        const moduleName = modules.find(m => m._id === selectedModule)?.name || "export";
        link.setAttribute("download", `${moduleName}-export.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      } else {
        console.log("Exported data:", response.data);
      }
    } catch (error) {
      console.error("Failed to export:", error);
    }
  };

  const handleFieldToggle = (fieldKey) => {
    const currentFields = reportConfig.fields;
    if (currentFields.includes(fieldKey)) {
      setReportConfig({
        ...reportConfig,
        fields: currentFields.filter(f => f !== fieldKey)
      });
    } else {
      setReportConfig({
        ...reportConfig,
        fields: [...currentFields, fieldKey]
      });
    }
  };

  const handleFilterChange = (key, value) => {
    setReportConfig({
      ...reportConfig,
      filters: { ...reportConfig.filters, [key]: value }
    });
  };

  return (
    <Layout>
      <div style={{ padding: "20px", maxWidth: "1400px", margin: "0 auto" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "bold", marginBottom: "24px" }}>Reports & Analytics</h1>

        {/* Module Selection */}
        <div style={{ backgroundColor: "white", padding: "20px", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", marginBottom: "24px" }}>
          <label style={{ display: "block", fontWeight: "600", marginBottom: "8px" }}>Select Module</label>
          <select
            value={selectedModule}
            onChange={(e) => setSelectedModule(e.target.value)}
            style={{ width: "100%", maxWidth: "400px", padding: "10px", border: "1px solid #d1d5db", borderRadius: "6px" }}
          >
            <option value="">Select a module...</option>
            {modules.map(module => (
              <option key={module._id} value={module._id}>{module.icon} {module.name}</option>
            ))}
          </select>
        </div>

        {selectedModule && (
          <>
            {/* Analytics Overview */}
            {analytics && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "16px", marginBottom: "24px" }}>
                <div style={{ backgroundColor: "white", padding: "20px", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
                  <div style={{ fontSize: "14px", color: "#6b7280", marginBottom: "4px" }}>Total Records</div>
                  <div style={{ fontSize: "32px", fontWeight: "bold", color: "#3b82f6" }}>{analytics.creationTrend?.reduce((sum, d) => sum + d.count, 0) || 0}</div>
                </div>
                {Object.entries(analytics.statusDistribution || {}).map(([status, count]) => (
                  <div key={status} style={{ backgroundColor: "white", padding: "20px", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
                    <div style={{ fontSize: "14px", color: "#6b7280", marginBottom: "4px", textTransform: "capitalize" }}>{status}</div>
                    <div style={{ fontSize: "32px", fontWeight: "bold" }}>{count}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Report Builder */}
            <div style={{ backgroundColor: "white", padding: "24px", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", marginBottom: "24px" }}>
              <h2 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "16px" }}>Build Report</h2>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px" }}>
                {/* Field Selection */}
                <div>
                  <h3 style={{ fontWeight: "600", marginBottom: "12px" }}>Select Fields</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "200px", overflowY: "auto" }}>
                    {fields.map(field => (
                      <label key={field.key} style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                        <input
                          type="checkbox"
                          checked={reportConfig.fields.includes(field.key)}
                          onChange={() => handleFieldToggle(field.key)}
                        />
                        {field.label}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Filters */}
                <div>
                  <h3 style={{ fontWeight: "600", marginBottom: "12px" }}>Filters</h3>
                  <div style={{ display: "grid", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "14px", marginBottom: "4px" }}>Status</label>
                      <select
                        value={reportConfig.filters.status || ""}
                        onChange={(e) => handleFilterChange("status", e.target.value)}
                        style={{ width: "100%", padding: "8px", border: "1px solid #d1d5db", borderRadius: "4px" }}
                      >
                        <option value="">All</option>
                        <option value="draft">Draft</option>
                        <option value="submitted">Submitted</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "14px", marginBottom: "4px" }}>Priority</label>
                      <select
                        value={reportConfig.filters.priority || ""}
                        onChange={(e) => handleFilterChange("priority", e.target.value)}
                        style={{ width: "100%", padding: "8px", border: "1px solid #d1d5db", borderRadius: "4px" }}
                      >
                        <option value="">All</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "14px", marginBottom: "4px" }}>Date From</label>
                      <input
                        type="date"
                        value={reportConfig.startDate}
                        onChange={(e) => setReportConfig({ ...reportConfig, startDate: e.target.value })}
                        style={{ width: "100%", padding: "8px", border: "1px solid #d1d5db", borderRadius: "4px" }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "14px", marginBottom: "4px" }}>Date To</label>
                      <input
                        type="date"
                        value={reportConfig.endDate}
                        onChange={(e) => setReportConfig({ ...reportConfig, endDate: e.target.value })}
                        style={{ width: "100%", padding: "8px", border: "1px solid #d1d5db", borderRadius: "4px" }}
                      />
                    </div>
                  </div>
                </div>

                {/* Group & Aggregate */}
                <div>
                  <h3 style={{ fontWeight: "600", marginBottom: "12px" }}>Group & Aggregate</h3>
                  <div style={{ display: "grid", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "14px", marginBottom: "4px" }}>Group By</label>
                      <select
                        value={reportConfig.groupBy}
                        onChange={(e) => setReportConfig({ ...reportConfig, groupBy: e.target.value })}
                        style={{ width: "100%", padding: "8px", border: "1px solid #d1d5db", borderRadius: "4px" }}
                      >
                        <option value="">No Grouping</option>
                        <option value="status">Status</option>
                        <option value="priority">Priority</option>
                        {fields.filter(f => ["select", "date"].includes(f.type)).map(field => (
                          <option key={field.key} value={`data.${field.key}`}>{field.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "14px", marginBottom: "4px" }}>Aggregate</label>
                      <select
                        value={reportConfig.aggregate}
                        onChange={(e) => setReportConfig({ ...reportConfig, aggregate: e.target.value })}
                        style={{ width: "100%", padding: "8px", border: "1px solid #d1d5db", borderRadius: "4px" }}
                      >
                        <option value="">Count Only</option>
                        <option value="sum_amount">Sum Amount</option>
                        <option value="avg_amount">Average</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "14px", marginBottom: "4px" }}>Sort By</label>
                      <select
                        value={reportConfig.sortBy}
                        onChange={(e) => setReportConfig({ ...reportConfig, sortBy: e.target.value })}
                        style={{ width: "100%", padding: "8px", border: "1px solid #d1d5db", borderRadius: "4px" }}
                      >
                        <option value="createdAt">Created Date</option>
                        <option value="status">Status</option>
                        <option value="priority">Priority</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
                <button
                  onClick={generateReport}
                  disabled={loading}
                  style={{
                    padding: "12px 24px",
                    backgroundColor: loading ? "#9ca3af" : "#3b82f6",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    fontWeight: "600",
                    cursor: loading ? "not-allowed" : "pointer"
                  }}
                >
                  {loading ? "Generating..." : "Generate Report"}
                </button>
                <button
                  onClick={() => exportData("json")}
                  style={{
                    padding: "12px 24px",
                    backgroundColor: "white",
                    color: "#374151",
                    border: "1px solid #d1d5db",
                    borderRadius: "6px",
                    fontWeight: "600",
                    cursor: "pointer"
                  }}
                >
                  Export JSON
                </button>
                <button
                  onClick={() => exportData("csv")}
                  style={{
                    padding: "12px 24px",
                    backgroundColor: "white",
                    color: "#374151",
                    border: "1px solid #d1d5db",
                    borderRadius: "6px",
                    fontWeight: "600",
                    cursor: "pointer"
                  }}
                >
                  Export CSV
                </button>
              </div>
            </div>

            {/* Results */}
            {results && (
              <div style={{ backgroundColor: "white", padding: "24px", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                  <h2 style={{ fontSize: "18px", fontWeight: "600" }}>
                    Report Results - {results.moduleName}
                  </h2>
                  <span style={{ color: "#6b7280" }}>{results.totalRecords} records</span>
                </div>

                {results.results.length === 0 ? (
                  <p style={{ textAlign: "center", color: "#6b7280", padding: "40px" }}>No records found matching your criteria</p>
                ) : (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                      <thead>
                        <tr style={{ borderBottom: "2px solid #e5e7eb" }}>
                          {results.results[0] && Object.keys(results.results[0]).map(key => (
                            <th key={key} style={{ padding: "12px", textAlign: "left", fontWeight: "600", color: "#374151" }}>
                              {key === "_id" ? (reportConfig.groupBy || "Group") : key === "count" ? "Count" : key}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {results.results.map((row, i) => (
                          <tr key={i} style={{ borderBottom: "1px solid #e5e7eb" }}>
                            {Object.entries(row).map(([key, value], j) => (
                              <td key={j} style={{ padding: "12px" }}>
                                {key === "count" || key === "total" || key === "average" 
                                  ? typeof value === "number" ? value.toLocaleString() : value
                                  : String(value)
                                }
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}

