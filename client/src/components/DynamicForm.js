import React, { useState } from "react";
import API from "../services/api";

export default function DynamicForm({ module, refresh }) {
  const [formValues, setFormValues] = useState({});
  const [file, setFile] = useState(null);

  const handleChange = (label, value) => {
    setFormValues({
      ...formValues,
      [label]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();
      formData.append("moduleId", module._id);
      formData.append("data", JSON.stringify(formValues));

      if (file) {
        formData.append("file", file);
      }

      await API.post("/module-data", formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      alert("Record Created 🚀");

      setFormValues({});
      setFile(null);

      if (refresh) refresh();

    } catch (err) {
      console.error(err);
      alert("Error creating record");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {module.fields.map((field) => (
        <div key={field._id} style={{ marginBottom: "10px" }}>
          <label>{field.label}</label>
          <input
            type={field.type === "number" ? "number" : "text"}
            value={formValues[field.label] || ""}
            onChange={(e) =>
              handleChange(field.label, e.target.value)
            }
          />
        </div>
      ))}

      {/* FILE INPUT */}
      <div style={{ marginBottom: "10px" }}>
        <label>Upload File</label>
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
              setFile(e.dataTransfer.files[0]);
            }
          }}
          style={{
            border: "2px dashed #ccc",
            padding: "20px",
            textAlign: "center",
            cursor: "pointer"
          }}
          onClick={() => document.getElementById("fileInput").click()}
        >
          {file ? file.name : "Drag & drop a file here or click to select"}
        </div>
        <input
          id="fileInput"
          type="file"
          style={{ display: "none" }}
          onChange={(e) => setFile(e.target.files[0])}
        />
        {file && (
          <div style={{ marginTop: "8px" }}>
            <button type="button" onClick={() => setFile(null)}>
              Remove file
            </button>
          </div>
        )}
      </div>

      <button type="submit">Submit</button>
    </form>
  );
}