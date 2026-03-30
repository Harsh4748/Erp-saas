import React, { useState } from "react";
import API from "../services/api";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";

const FIELD_TYPES = [
  { value: "text", label: "Text", icon: "📝" },
  { value: "number", label: "Number", icon: "🔢" },
  { value: "date", label: "Date", icon: "📅" },
  { value: "datetime", label: "Date & Time", icon: "⏰" },
  { value: "textarea", label: "Long Text", icon: "📄" },
  { value: "select", label: "Dropdown", icon: "📋" },
  { value: "multiselect", label: "Multi-Select", icon: "☑️" },
  { value: "checkbox", label: "Checkbox", icon: "✅" },
  { value: "radio", label: "Radio", icon: "⭕" },
  { value: "currency", label: "Currency", icon: "💰" },
  { value: "email", label: "Email", icon: "📧" },
  { value: "phone", label: "Phone", icon: "📱" },
  { value: "url", label: "URL", icon: "🔗" },
  { value: "file", label: "File Upload", icon: "📎" },
];

const ICONS = ["📦", "📝", "📊", "📈", "👥", "💼", "💰", "🏠", "🚚", "📦", "🛒", "📋", "🎯", "⚙️", "📨", "📞"];

export default function CreateModule() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("📦");
  const [fields, setFields] = useState([]);
  const [workflowEnabled, setWorkflowEnabled] = useState(false);
  const [workflowStages, setWorkflowStages] = useState([
    { name: "Draft", status: "draft", color: "#6b7280", order: 0 },
    { name: "Submitted", status: "submitted", color: "#3b82f6", order: 1 },
    { name: "Approved", status: "approved", color: "#10b981", order: 2 },
  ]);
  const [settings, setSettings] = useState({
    allowAttachments: true,
    maxAttachments: 5,
    requireApproval: false,
    enableComments: true,
    enableAuditLog: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generateKey = (label) => {
    return label.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
  };

  const addField = () => {
    setFields([
      ...fields,
      {
        label: "",
        key: "",
        type: "text",
        required: false,
        placeholder: "",
        helpText: "",
        options: [],
        validation: {},
        order: fields.length,
      },
    ]);
  };

  const updateField = (index, updates) => {
    const newFields = [...fields];
    newFields[index] = { ...newFields[index], ...updates };
    
    // Auto-generate key if label changes and key is empty
    if (updates.label && !newFields[index].key) {
      newFields[index].key = generateKey(updates.label);
    }
    
    setFields(newFields);
  };

  const removeField = (index) => {
    setFields(fields.filter((_, i) => i !== index));
  };

  const addOption = (fieldIndex) => {
    const newFields = [...fields];
    newFields[fieldIndex].options = [
      ...(newFields[fieldIndex].options || []),
      { label: "", value: "" },
    ];
    setFields(newFields);
  };

  const updateOption = (fieldIndex, optionIndex, updates) => {
    const newFields = [...fields];
    newFields[fieldIndex].options[optionIndex] = {
      ...newFields[fieldIndex].options[optionIndex],
      ...updates,
    };
    setFields(newFields);
  };

  const removeOption = (fieldIndex, optionIndex) => {
    const newFields = [...fields];
    newFields[fieldIndex].options = newFields[fieldIndex].options.filter(
      (_, i) => i !== optionIndex
    );
    setFields(newFields);
  };

  const addWorkflowStage = () => {
    setWorkflowStages([
      ...workflowStages,
      {
        name: "",
        status: `stage_${workflowStages.length}`,
        color: "#6b7280",
        order: workflowStages.length,
      },
    ]);
  };

  const updateWorkflowStage = (index, updates) => {
    const newStages = [...workflowStages];
    newStages[index] = { ...newStages[index], ...updates };
    setWorkflowStages(newStages);
  };

  const removeWorkflowStage = (index) => {
    setWorkflowStages(workflowStages.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("Module name is required");
      return;
    }
    if (fields.length === 0) {
      setError("At least one field is required");
      return;
    }

    // Validate fields
    for (let i = 0; i < fields.length; i++) {
      if (!fields[i].label.trim()) {
        setError(`Field ${i + 1}: Label is required`);
        return;
      }
      if (!fields[i].key.trim()) {
        fields[i].key = generateKey(fields[i].label);
      }
    }

    setLoading(true);
    setError("");

    try {
      const response = await API.post("/modules", {
        name,
        description,
        icon,
        fields,
        workflowEnabled,
        workflowStages: workflowEnabled ? workflowStages : [],
        settings,
        defaultPermissions: {
          canCreate: true,
          canRead: true,
          canUpdate: true,
          canDelete: false,
          canApprove: workflowEnabled,
        },
      });
      navigate(`/modules/${response.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create module");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "20px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "bold", marginBottom: "24px" }}>
          Create New Module
        </h1>

        {error && (
          <div
            style={{
              padding: "12px",
              backgroundColor: "#fee2e2",
              color: "#dc2626",
              borderRadius: "6px",
              marginBottom: "16px",
            }}
          >
            {error}
          </div>
        )}

        {/* Basic Info */}
        <div
          style={{
            backgroundColor: "white",
            padding: "24px",
            borderRadius: "8px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            marginBottom: "24px",
          }}
        >
          <h2 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "16px" }}>
            Basic Information
          </h2>

          <div style={{ display: "grid", gap: "16px" }}>
            <div>
              <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>
                Module Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Employee Management"
                style={{
                  width: "100%",
                  padding: "10px",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what this module is for..."
                rows={3}
                style={{
                  width: "100%",
                  padding: "10px",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>
                Icon
              </label>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {ICONS.map((ic) => (
                  <button
                    key={ic}
                    onClick={() => setIcon(ic)}
                    style={{
                      fontSize: "24px",
                      padding: "8px",
                      border: icon === ic ? "2px solid #3b82f6" : "1px solid #d1d5db",
                      borderRadius: "6px",
                      backgroundColor: icon === ic ? "#eff6ff" : "white",
                      cursor: "pointer",
                    }}
                  >
                    {ic}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Fields */}
        <div
          style={{
            backgroundColor: "white",
            padding: "24px",
            borderRadius: "8px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <h2 style={{ fontSize: "18px", fontWeight: "600" }}>Form Fields</h2>
            <button
              onClick={addField}
              style={{
                padding: "8px 16px",
                backgroundColor: "#3b82f6",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "500",
              }}
            >
              + Add Field
            </button>
          </div>

          {fields.length === 0 ? (
            <p style={{ color: "#6b7280", textAlign: "center", padding: "20px" }}>
              No fields added yet. Click "Add Field" to start building your form.
            </p>
          ) : (
            <div style={{ display: "grid", gap: "16px" }}>
              {fields.map((field, index) => (
                <div
                  key={index}
                  style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "16px",
                    backgroundColor: "#f9fafb",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: "12px",
                    }}
                  >
                    <span style={{ fontWeight: "600", color: "#374151" }}>
                      Field {index + 1}
                    </span>
                    <button
                      onClick={() => removeField(index)}
                      style={{
                        color: "#dc2626",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        fontSize: "14px",
                      }}
                    >
                      Remove
                    </button>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    <div>
                      <label
                        style={{
                          display: "block",
                          fontSize: "14px",
                          marginBottom: "4px",
                          color: "#374151",
                        }}
                      >
                        Label *
                      </label>
                      <input
                        type="text"
                        value={field.label}
                        onChange={(e) => updateField(index, { label: e.target.value })}
                        placeholder="Field label"
                        style={{
                          width: "100%",
                          padding: "8px",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                        }}
                      />
                    </div>

                    <div>
                      <label
                        style={{
                          display: "block",
                          fontSize: "14px",
                          marginBottom: "4px",
                          color: "#374151",
                        }}
                      >
                        Field Key
                      </label>
                      <input
                        type="text"
                        value={field.key}
                        onChange={(e) => updateField(index, { key: e.target.value })}
                        placeholder="auto_generated_key"
                        style={{
                          width: "100%",
                          padding: "8px",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                          fontFamily: "monospace",
                          fontSize: "13px",
                        }}
                      />
                    </div>

                    <div>
                      <label
                        style={{
                          display: "block",
                          fontSize: "14px",
                          marginBottom: "4px",
                          color: "#374151",
                        }}
                      >
                        Field Type
                      </label>
                      <select
                        value={field.type}
                        onChange={(e) => updateField(index, { type: e.target.value })}
                        style={{
                          width: "100%",
                          padding: "8px",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                        }}
                      >
                        {FIELD_TYPES.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.icon} {type.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "8px", paddingTop: "24px" }}>
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={(e) => updateField(index, { required: e.target.checked })}
                        id={`required-${index}`}
                      />
                      <label htmlFor={`required-${index}`} style={{ fontSize: "14px" }}>
                        Required field
                      </label>
                    </div>

                    <div>
                      <label
                        style={{
                          display: "block",
                          fontSize: "14px",
                          marginBottom: "4px",
                          color: "#374151",
                        }}
                      >
                        Placeholder
                      </label>
                      <input
                        type="text"
                        value={field.placeholder}
                        onChange={(e) => updateField(index, { placeholder: e.target.value })}
                        placeholder="Placeholder text"
                        style={{
                          width: "100%",
                          padding: "8px",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                        }}
                      />
                    </div>

                    <div>
                      <label
                        style={{
                          display: "block",
                          fontSize: "14px",
                          marginBottom: "4px",
                          color: "#374151",
                        }}
                      >
                        Help Text
                      </label>
                      <input
                        type="text"
                        value={field.helpText}
                        onChange={(e) => updateField(index, { helpText: e.target.value })}
                        placeholder="Help text for users"
                        style={{
                          width: "100%",
                          padding: "8px",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                        }}
                      />
                    </div>
                  </div>

                  {/* Options for select/multiselect/radio */}
                  {["select", "multiselect", "radio"].includes(field.type) && (
                    <div style={{ marginTop: "12px" }}>
                      <label
                        style={{
                          display: "block",
                          fontSize: "14px",
                          marginBottom: "8px",
                          color: "#374151",
                          fontWeight: "500",
                        }}
                      >
                        Options
                      </label>
                      {field.options?.map((option, optIndex) => (
                        <div
                          key={optIndex}
                          style={{
                            display: "flex",
                            gap: "8px",
                            marginBottom: "8px",
                          }}
                        >
                          <input
                            type="text"
                            value={option.label}
                            onChange={(e) =>
                              updateOption(index, optIndex, {
                                label: e.target.value,
                                value: e.target.value.toLowerCase().replace(/\s+/g, "_"),
                              })
                            }
                            placeholder="Label"
                            style={{
                              flex: 1,
                              padding: "6px",
                              border: "1px solid #d1d5db",
                              borderRadius: "4px",
                            }}
                          />
                          <input
                            type="text"
                            value={option.value}
                            onChange={(e) =>
                              updateOption(index, optIndex, { value: e.target.value })
                            }
                            placeholder="Value"
                            style={{
                              flex: 1,
                              padding: "6px",
                              border: "1px solid #d1d5db",
                              borderRadius: "4px",
                            }}
                          />
                          <button
                            onClick={() => removeOption(index, optIndex)}
                            style={{
                              color: "#dc2626",
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={() => addOption(index)}
                        style={{
                          fontSize: "14px",
                          color: "#3b82f6",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                        }}
                      >
                        + Add Option
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Workflow Settings */}
        <div
          style={{
            backgroundColor: "white",
            padding: "24px",
            borderRadius: "8px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <h2 style={{ fontSize: "18px", fontWeight: "600" }}>Workflow Settings</h2>
            <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={workflowEnabled}
                onChange={(e) => setWorkflowEnabled(e.target.checked)}
              />
              <span style={{ fontWeight: "500" }}>Enable Workflow</span>
            </label>
          </div>

          {workflowEnabled && (
            <div>
              {workflowStages.map((stage, index) => (
                <div
                  key={index}
                  style={{
                    display: "flex",
                    gap: "12px",
                    alignItems: "center",
                    marginBottom: "8px",
                    padding: "12px",
                    backgroundColor: "#f9fafb",
                    borderRadius: "6px",
                  }}
                >
                  <input
                    type="color"
                    value={stage.color}
                    onChange={(e) => updateWorkflowStage(index, { color: e.target.value })}
                    style={{ width: "40px", height: "40px", border: "none", cursor: "pointer" }}
                  />
                  <input
                    type="text"
                    value={stage.name}
                    onChange={(e) => updateWorkflowStage(index, { name: e.target.value })}
                    placeholder="Stage name"
                    style={{
                      flex: 1,
                      padding: "8px",
                      border: "1px solid #d1d5db",
                      borderRadius: "4px",
                    }}
                  />
                  <input
                    type="text"
                    value={stage.status}
                    onChange={(e) => updateWorkflowStage(index, { status: e.target.value })}
                    placeholder="Status"
                    style={{
                      flex: 1,
                      padding: "8px",
                      border: "1px solid #d1d5db",
                      borderRadius: "4px",
                    }}
                  />
                  <button
                    onClick={() => removeWorkflowStage(index)}
                    style={{
                      color: "#dc2626",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    ✕
                  </button>
                </div>
              ))}
              <button
                onClick={addWorkflowStage}
                style={{
                  fontSize: "14px",
                  color: "#3b82f6",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  marginTop: "8px",
                }}
              >
                + Add Stage
              </button>
            </div>
          )}
        </div>

        {/* Module Settings */}
        <div
          style={{
            backgroundColor: "white",
            padding: "24px",
            borderRadius: "8px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            marginBottom: "24px",
          }}
        >
          <h2 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "16px" }}>
            Module Settings
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="checkbox"
                checked={settings.allowAttachments}
                onChange={(e) =>
                  setSettings({ ...settings, allowAttachments: e.target.checked })
                }
              />
              Allow File Attachments
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="checkbox"
                checked={settings.enableComments}
                onChange={(e) =>
                  setSettings({ ...settings, enableComments: e.target.checked })
                }
              />
              Enable Comments
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="checkbox"
                checked={settings.enableAuditLog}
                onChange={(e) =>
                  setSettings({ ...settings, enableAuditLog: e.target.checked })
                }
              />
              Enable Audit Log
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="checkbox"
                checked={settings.requireApproval}
                onChange={(e) =>
                  setSettings({ ...settings, requireApproval: e.target.checked })
                }
              />
              Require Approval
            </label>
          </div>
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            width: "100%",
            padding: "14px",
            backgroundColor: loading ? "#9ca3af" : "#10b981",
            color: "white",
            border: "none",
            borderRadius: "8px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Creating Module..." : "Create Module"}
        </button>
      </div>
    </Layout>
  );
}

