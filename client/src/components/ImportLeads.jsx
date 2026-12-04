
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
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const validRecords = records.filter(
    (record) => record.errors.length === 0
  );

  const invalidRecords = records.filter(
    (record) => record.errors.length > 0
  );

  const handleFileChange = async (event) => {
    const selectedFile = event.target.files?.[0] || null;

    setFile(selectedFile);
    setRecords([]);
    setError("");
    setResult(null);

    if (!selectedFile) return;

    try {
      const text = (await selectedFile.text()).replace(/^\uFEFF/, "");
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

      const parsedRecords = rows.slice(1).map((cells, index) => {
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

        const errors = [];

        if (!lead.name.trim()) {
          errors.push("Name is required");
        }

        if (!emailPattern.test(lead.email)) {
          errors.push("Invalid email");
        }

        if (!allowedStatuses.includes(lead.status)) {
          errors.push("Invalid status");
        }

        return {
          rowNumber: index + 2,
          lead,
          errors,
        };
      });

      setRecords(parsedRecords);
    } catch (fileError) {
      setError(fileError.message);
    }
  };

  const handleImport = async () => {
    if (validRecords.length === 0) {
      setError("There are no valid records to import.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    let imported = 0;
    const failures = invalidRecords.map(
      (record) =>
        `Row ${record.rowNumber}: ${record.errors.join(", ")}`
    );

    try {
      for (const record of validRecords) {
        try {
          await apiRequest("/leads", {
            method: "POST",
            body: record.lead,
          });

          imported += 1;
        } catch (requestError) {
          failures.push(
            `Row ${record.rowNumber}: ${requestError.message}`
          );
        }
      }

      setResult({
        imported,
        failed: failures.length,
        failures,
      });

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
            <p>Upload and preview your CSV records.</p>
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
            onChange={handleFileChange}
            disabled={loading}
          />

          <p className="import-hint">
            Required: name, email. Optional: phone, source, status.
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

          {records.length > 0 && (
            <div className="import-preview">
              <h3>CSV Preview</h3>

              <div className="import-preview-summary">
                <span>Total: {records.length}</span>
                <span>Valid: {validRecords.length}</span>
                <span>Invalid: {invalidRecords.length}</span>
              </div>

              <div className="import-preview-table-wrapper">
                <table className="import-preview-table">
                  <thead>
                    <tr>
                      <th>Row</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Source</th>
                      <th>Status</th>
                      <th>Validation</th>
                    </tr>
                  </thead>

                  <tbody>
                    {records.map((record) => (
                      <tr
                        key={record.rowNumber}
                        className={
                          record.errors.length > 0
                            ? "import-row-invalid"
                            : "import-row-valid"
                        }
                      >
                        <td>{record.rowNumber}</td>
                        <td>{record.lead.name || "—"}</td>
                        <td>{record.lead.email || "—"}</td>
                        <td>{record.lead.phone || "—"}</td>
                        <td>{record.lead.source || "—"}</td>
                        <td>{record.lead.status}</td>
                        <td>
                          {record.errors.length === 0
                            ? "Valid"
                            : record.errors.join(", ")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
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
            disabled={loading || validRecords.length === 0}
          >
            {loading
              ? "Importing..."
              : `Import ${validRecords.length} Valid Leads`}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ImportLeads;
