
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ImportLeads from "../ImportLeads";
import { apiRequest } from "../../services/api";

vi.mock("../../services/api", () => ({
  apiRequest: vi.fn(),
}));

describe("ImportLeads Component", () => {
  const onClose = vi.fn();
  const onImportComplete = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    onImportComplete.mockResolvedValue(undefined);
  });

  const renderImport = () =>
    render(
      <ImportLeads
        onClose={onClose}
        onImportComplete={onImportComplete}
      />
    );

  const uploadCSV = async (content, filename = "leads.csv") => {
    const file = new File([content], filename, {
      type: "text/csv",
    });

    fireEvent.change(screen.getByLabelText("Choose CSV file"), {
      target: { files: [file] },
    });

    await waitFor(() => {
      expect(screen.getByText(`Selected: ${filename}`)).toBeInTheDocument();
    });
  };

  it("renders the import modal", () => {
    renderImport();

    expect(
      screen.getByRole("heading", { name: "Import Leads" })
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Choose CSV file")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });

  it("calls onClose when the close button is clicked", () => {
    renderImport();

    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("previews valid CSV records", async () => {
    renderImport();

    await uploadCSV(
      "name,email,phone,source,status\nAbebe,abebe@example.com,0911223344,Website,new"
    );

    expect(screen.getByText("CSV Preview")).toBeInTheDocument();
    expect(screen.getByText("Abebe")).toBeInTheDocument();
    expect(screen.getByText("abebe@example.com")).toBeInTheDocument();
    expect(screen.getByText("Total: 1")).toBeInTheDocument();
    expect(screen.getByText("Valid: 1")).toBeInTheDocument();
    expect(screen.getByText("Invalid: 0")).toBeInTheDocument();
  });

  it("identifies invalid email addresses", async () => {
    renderImport();

    await uploadCSV(
      "name,email\nAbebe,invalid-email"
    );

    expect(screen.getByText("Invalid email")).toBeInTheDocument();
    expect(screen.getByText("Invalid: 1")).toBeInTheDocument();
  });

  it("identifies missing names", async () => {
    renderImport();

    await uploadCSV(
      "name,email\n,abebe@example.com"
    );

    expect(screen.getByText("Name is required")).toBeInTheDocument();
  });

  it("identifies invalid lead statuses", async () => {
    renderImport();

    await uploadCSV(
      "name,email,status\nAbebe,abebe@example.com,pending"
    );

    expect(screen.getByText("Invalid status")).toBeInTheDocument();
  });

  it("rejects CSV files without required headers", async () => {
    renderImport();

    await uploadCSV(
      "phone,source\n0911223344,Website"
    );

    expect(
      screen.getByText(
        "CSV must contain at least the name and email columns."
      )
    ).toBeInTheDocument();
  });

  it("rejects CSV files without lead records", async () => {
    renderImport();

    await uploadCSV("name,email");

    expect(
      screen.getByText("The CSV file has no lead records.")
    ).toBeInTheDocument();
  });

  it("imports valid records successfully", async () => {
    apiRequest.mockResolvedValue({ message: "Lead created" });

    renderImport();

    await uploadCSV(
      "name,email,phone,source,status\nAbebe,abebe@example.com,0911223344,Website,new"
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Import 1 Valid Leads" })
    );

    await waitFor(() => {
      expect(apiRequest).toHaveBeenCalledWith("/leads", {
        method: "POST",
        body: {
          name: "Abebe",
          email: "abebe@example.com",
          phone: "0911223344",
          source: "Website",
          status: "new",
        },
      });
    });

    expect(
      await screen.findByText("Successfully imported: 1")
    ).toBeInTheDocument();

    expect(onImportComplete).toHaveBeenCalledTimes(1);
  });

  it("reports API failures during import", async () => {
    apiRequest.mockRejectedValue(new Error("Server unavailable"));

    renderImport();

    await uploadCSV(
      "name,email\nAbebe,abebe@example.com"
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Import 1 Valid Leads" })
    );

    expect(
      await screen.findByText("Successfully imported: 0")
    ).toBeInTheDocument();

    expect(screen.getByText("Failed rows: 1")).toBeInTheDocument();

    expect(
      screen.getByText("Row 2: Server unavailable")
    ).toBeInTheDocument();

    expect(onImportComplete).not.toHaveBeenCalled();
  });

  it("does not import when every record is invalid", async () => {
    renderImport();

    await uploadCSV(
      "name,email\nAbebe,invalid-email"
    );

    expect(
      screen.getByRole("button", { name: "Import 0 Valid Leads" })
    ).toBeDisabled();

    expect(apiRequest).not.toHaveBeenCalled();
  });
});
