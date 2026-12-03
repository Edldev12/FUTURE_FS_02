
import { useState } from "react";
import { apiRequest } from "../services/api";
import "./ImportLeads.css";

const parseCSV = (text) => {
  const rows = [];
  let row = [];
  let value = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"' && insideQuotes && nextChar === '"') {
      value += '"';
      i += 1;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === "," && !insideQuotes) {
      row.push(value.trim());
      value = "";
    } else if ((char === "\n" || char === "\r") && !insideQuotes) {
      if (char === "\r" && nextChar === "\n") i += 1;

      row.push(value.trim());

      if (row.some((cell) => cell !== "")) {
        rows.push(row);
      }

      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  row.push(value.trim());

  if (row.some((cell) => cell !== "")) {
    rows.push(row);
  }

  return rows;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const allowedStatuses = ["new", "contacted", "converted"];

function ImportLeads({ onClose, onImportComplete }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleImport = async () => {
    if (!file) {
      setError("Please select a CSV file.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const text = (await file.text()).replace(/^\uFEFF/, "");
      const rows = parseCSV(text);

      if (rows.length < 2) {
        throw new Error("The CSV file has no lead records.");
      }

      const headers = rows[0].map((header) =>
        header.trim().toLowerCase()
      );

      const nameIndex = headers.indexOf("name");
      const emailIndex = headers.indexOf("email");
      const phoneIndex = headers.indexOf("phone");
      const sourceIndex = headers.indexOf("source");
      const statusIndex = headers.indexOf("status");

      if (nameIndex === -1 || emailIndex === -1) {
        throw new Error(
          "CSV must contain at least the name and email columns."
        );
      }

      let imported = 0;
      const failures = [];

      for (let i = 1; i < rows.length; i += 1) {
        const cells = rows[i];

        const lead = {
          name: cells[nameIndex] || "",
          email: cells[emailIndex] || "",
          phone: phoneIndex >= 0 ? cells[phoneIndex] || "" : "",
          source: sourceIndex >= 0 ? cells[sourceIndex] || "" : "",
          status:
            statusIndex >= 0 && cells[statusIndex]
              ? cells[statusIndex].toLowerCase()
              : "new",
        };

        if (!lead.name.trim()) {
          failures.push(`Row ${i + 1}: Name is required.`);
          continue;
        }

        if (!emailPattern.test(lead.email)) {
          failures.push(`Row ${i + 1}: Invalid email address.`);
          continue;
        }

        if (!allowedStatuses.includes(lead.status)) {
          failures.push(`Row ${i + 1}: Invalid status.`);
          continue;
        }

        try {
          await apiRequest("/leads", {
            method: "POST",
            body: lead,
          });

          imported += 1;
        } catch (requestError) {
          failures.push(
            `Row ${i + 1}: ${requestError.message}`
          );
        }
      }

      setResult({ imported, failed: failures.length, failures });

      if (imported > 0) {
        await onImportComplete();
      }
    } catch (importError) {
      setError(importError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="import-leads-overlay">
      <div className="import-leads-modal">
        <div className="import-leads-header">
          <div>
            <h2>Import Leads</h2>
            <p>Upload a CSV file to add multiple leads.</p>
          </div>

          <button
            type="button"
            className="import-close-button"
            onClick={onClose}
            disabled={loading}
          >
            ×
          </button>
        </div>

        <div className="import-leads-content">
          <label htmlFor="leads-csv-file">Choose CSV file</label>

          <input
            id="leads-csv-file"
            type="file"
            accept=".csv,text/csv"
            onChange={(event) => {
              setFile(event.target.files?.[0] || null);
              setError("");
              setResult(null);
            }}
            disabled={loading}
          />

          <p className="import-hint">
            Required columns: name, email. Optional: phone, source, status.
            Status must be new, contacted, or converted.
          </p>

          {file && (
            <p className="import-file-name">
              Selected: {file.name}
            </p>
          )}

          {error && (
            <p className="import-error">{error}</p>
          )}

          {result && (
            <div className="import-result">
              <p>Successfully imported: {result.imported}</p>
              <p>Failed rows: {result.failed}</p>

              {result.failures.length > 0 && (
                <ul>
                  {result.failures.map((failure, index) => (
                    <li key={index}>{failure}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="import-leads-actions">
          <button
            type="button"
            className="import-cancel-button"
            onClick={onClose}
            disabled={loading}
          >
            Close
          </button>

          <button
            type="button"
            className="import-submit-button"
            onClick={handleImport}
            disabled={loading || !file}
          >
            {loading ? "Importing..." : "Import Leads"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ImportLeads;
