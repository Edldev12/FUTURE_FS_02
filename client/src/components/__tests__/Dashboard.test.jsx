
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import Dashboard from "../Dashboard";
import { apiRequest } from "../../services/api";

vi.mock("../../services/api", () => ({

  apiRequest: vi.fn(),
}));

vi.mock("../AddLead", () => ({
  default: ({ onClose, onLeadAdded }) => (
    <div>
      <h2>Add Lead Modal</h2>
      <button onClick={onClose}>Close Add</button>
      <button onClick={onLeadAdded}>Save Add</button>
    </div>
  ),
}));

vi.mock("../EditLead", () => ({
  default: ({ lead, onClose, onLeadUpdated }) => (
    <div>
      <h2>Edit Lead Modal</h2>
      <p>{lead.name}</p>
      <button onClick={onClose}>Close Edit</button>
      <button onClick={onLeadUpdated}>Save Edit</button>
    </div>
  ),
}));

vi.mock("../LeadDetails", () => ({
  default: ({ lead, onClose }) => (
    <div>
      <h2>Lead Details Modal</h2>
      <p>{lead.name}</p>
      <button onClick={onClose}>Close Details</button>
    </div>
  ),
}));

vi.mock("../Leads", () => ({
  default: ({ leads, loading, onAddLead, onRefresh }) => (
    <div>
      <h2>Leads Page</h2>
      <p>Lead count: {leads.length}</p>
      {loading && <p>Loading leads page...</p>}
      <button onClick={onAddLead}>Add from Leads</button>
      <button onClick={onRefresh}>Refresh Leads</button>
    </div>
  ),
}));

vi.mock("../Analytics", () => ({
  default: ({ leads }) => (
    <div>
      <h2>Analytics Page</h2>
      <p>Analytics lead count: {leads.length}</p>
    </div>
  ),
}));

vi.mock("../Settings", () => ({
  default: ({ admin, theme, onLogout, onThemeChange }) => (
    <div>
      <h2>Settings Page</h2>
      <p>{admin.name}</p>
      <p>{theme}</p>
      <button onClick={onLogout}>Settings Logout</button>
      <button onClick={() => onThemeChange("dark")}>Change Theme</button>
    </div>
  ),
}));

describe("Dashboard Component", () => {
  const admin = {
    name: "Edlawit",
    email: "admin@example.com",
  };

  const leads = [
    {
      id: 1,
      name: "Abebe",
      email: "abebe@example.com",
      phone: "0911000001",
      source: "Website",
      status: "new",
      created_at: "2026-12-01T10:00:00.000Z",
    },
    {
      id: 2,
      name: "Sara",
      email: "sara@example.com",
      phone: "0911000002",
      source: "Referral",
      status: "contacted",
      created_at: "2026-12-02T10:00:00.000Z",
    },
    {
      id: 3,
      name: "Dawit",
      email: "dawit@example.com",
      phone: "0911000003",
      source: "Social Media",
      status: "converted",
      created_at: "2026-12-03T10:00:00.000Z",
    },
    {
      id: 4,
      name: "Marta",
      email: "marta@example.com",
      phone: "0911000004",
      source: "Website",
      status: "new",
      created_at: "2026-12-04T10:00:00.000Z",
    },
  ];

  const onLogout = vi.fn();
  const onThemeChange = vi.fn();

  const renderDashboard = (props = {}) =>
    render(
      <Dashboard
        admin={admin}
        onLogout={onLogout}
        theme="light"
        onThemeChange={onThemeChange}
        {...props}
      />
    );

  beforeEach(() => {
    vi.clearAllMocks();
    apiRequest.mockResolvedValue({ leads });
  });

  it("renders the Dashboard heading", async () => {
    renderDashboard();

    expect(
      screen.getByRole("heading", { name: "Dashboard" })
    ).toBeInTheDocument();

    await screen.findByText("Recent Leads");
  });

  it("displays the admin welcome message", async () => {
    renderDashboard();

    expect(
      screen.getByRole("heading", { name: "Welcome back, Edlawit!" })
    ).toBeInTheDocument();

    await screen.findByText("Recent Leads");
  });

  it("displays the administrator name and avatar initial", async () => {
    renderDashboard();

    expect(screen.getAllByText("Edlawit").length).toBeGreaterThan(0);
    expect(screen.getAllByText("E").length).toBeGreaterThan(0);

    await screen.findByText("Recent Leads");
  });

  it("fetches leads when the dashboard loads", async () => {
    renderDashboard();

    await waitFor(() => {
      expect(apiRequest).toHaveBeenCalledWith("/leads");
    });
  });

  it("displays the correct lead statistics", async () => {
    renderDashboard();

    await screen.findByText("Recent Leads");

    const cards = document.querySelectorAll(".stat-card");

    expect(cards).toHaveLength(4);
    expect(cards[0]).toHaveTextContent("Total Leads");
    expect(cards[0]).toHaveTextContent("4");
    expect(cards[1]).toHaveTextContent("New Leads");
    expect(cards[1]).toHaveTextContent("2");
    expect(cards[2]).toHaveTextContent("Contacted");
    expect(cards[2]).toHaveTextContent("1");
    expect(cards[3]).toHaveTextContent("Converted");
    expect(cards[3]).toHaveTextContent("1");
  });

  it("displays the recent leads table", async () => {
    renderDashboard();

    expect(await screen.findByText("Abebe")).toBeInTheDocument();
    expect(screen.getByText("abebe@example.com")).toBeInTheDocument();
    expect(screen.getByText("Sara")).toBeInTheDocument();
    expect(screen.getByText("Dawit")).toBeInTheDocument();
  });

  it("displays a loading state while fetching leads", () => {
    apiRequest.mockReturnValue(new Promise(() => { }));

    renderDashboard();

    expect(screen.getAllByText("...")).toHaveLength(4);
    expect(screen.getByText("Loading leads...")).toBeInTheDocument();
  });

  it("displays an empty state when there are no leads", async () => {
    apiRequest.mockResolvedValue({ leads: [] });

    renderDashboard();

    expect(await screen.findByText("No leads found")).toBeInTheDocument();
    expect(screen.getByText("Add your first lead to get started.")).toBeInTheDocument();
  });

  it("displays an error when the API request fails", async () => {
    apiRequest.mockRejectedValue(new Error("Server unavailable"));

    renderDashboard();

    expect(await screen.findByText("Server unavailable")).toBeInTheDocument();
    expect(screen.getByText("Unable to load leads")).toBeInTheDocument();
  });

  it("retries loading leads when Try Again is clicked", async () => {
    apiRequest
      .mockRejectedValueOnce(new Error("Server unavailable"))
      .mockResolvedValueOnce({ leads });

    renderDashboard();

    expect(await screen.findByText("Try Again")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Try Again"));

    await waitFor(() => {
      expect(apiRequest).toHaveBeenCalledTimes(2);
    });

    expect(await screen.findByText("Abebe")).toBeInTheDocument();
  });

  it("opens the Add Lead modal", async () => {
    renderDashboard();

    await screen.findByText("Recent Leads");
    fireEvent.click(screen.getByRole("button", { name: "+ Add Lead" }));

    expect(screen.getByText("Add Lead Modal")).toBeInTheDocument();
  });

  it("closes the Add Lead modal", async () => {
    renderDashboard();

    await screen.findByText("Recent Leads");
    fireEvent.click(screen.getByRole("button", { name: "+ Add Lead" }));
    fireEvent.click(screen.getByRole("button", { name: "Close Add" }));

    expect(screen.queryByText("Add Lead Modal")).not.toBeInTheDocument();
  });

  it("refreshes leads when Refresh is clicked", async () => {
    renderDashboard();

    await screen.findByText("Recent Leads");

    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));

    await waitFor(() => {
      expect(apiRequest).toHaveBeenCalledTimes(2);
    });
  });

  it("navigates to the Leads page", async () => {
    renderDashboard();

    await screen.findByText("Recent Leads");
    fireEvent.click(screen.getByRole("button", { name: /Leads/ }));

    expect(screen.getByRole("heading", { name: "Leads Page" })).toBeInTheDocument();
  });

  it("navigates to the Analytics page", async () => {
    renderDashboard();

    await screen.findByText("Recent Leads");
    fireEvent.click(screen.getByRole("button", { name: /Analytics/ }));

    expect(screen.getByRole("heading", { name: "Analytics Page" })).toBeInTheDocument();
    expect(screen.getByText("Analytics lead count: 4")).toBeInTheDocument();
  });

  it("navigates to the Settings page", async () => {
    renderDashboard();

    await screen.findByText("Recent Leads");
    fireEvent.click(screen.getByRole("button", { name: /Settings/ }));

    expect(screen.getByRole("heading", { name: "Settings Page" })).toBeInTheDocument();
  });

  it("opens the Edit Lead modal", async () => {
    renderDashboard();

    await screen.findByText("Abebe");

    const rows = document.querySelectorAll(".leads-table tbody tr");
    fireEvent.click(rows[0].querySelector(".edit-lead-button"));

    expect(screen.getByText("Edit Lead Modal")).toBeInTheDocument();
    expect(screen.getAllByText("Abebe").length).toBeGreaterThan(0);
  });

  it("opens the Lead Details modal", async () => {
    renderDashboard();

    await screen.findByText("Abebe");

    const rows = document.querySelectorAll(".leads-table tbody tr");
    fireEvent.click(rows[0].querySelector(".view-lead-button"));

    expect(screen.getByText("Lead Details Modal")).toBeInTheDocument();
  });

  it("asks for confirmation before deleting a lead", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(false);

    renderDashboard();

    await screen.findByText("Abebe");

    const rows = Array.from(
      document.querySelectorAll(".leads-table tbody tr")
    );

    const abebeRow = rows.find((row) => row.textContent.includes("Abebe"));

    fireEvent.click(abebeRow.querySelector(".delete-lead-button"));

    expect(confirmSpy).toHaveBeenCalledWith(
      "Are you sure you want to delete Abebe?"
    );

    expect(apiRequest).toHaveBeenCalledTimes(1);

    confirmSpy.mockRestore();
  });

  it("deletes a lead after confirmation", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);

    renderDashboard();

    await screen.findByText("Abebe");

    const rows = Array.from(
      document.querySelectorAll(".leads-table tbody tr")
    );

    const abebeRow = rows.find((row) => row.textContent.includes("Abebe"));

    fireEvent.click(abebeRow.querySelector(".delete-lead-button"));

    await waitFor(() => {
      expect(apiRequest).toHaveBeenCalledWith("/leads/1", {
        method: "DELETE",
      });
    });

    confirmSpy.mockRestore();
  });

  it("updates a lead status", async () => {
    renderDashboard();

    await screen.findByText("Abebe");

    const rows = Array.from(
      document.querySelectorAll(".leads-table tbody tr")
    );

    const abebeRow = rows.find((row) => row.textContent.includes("Abebe"));
    const statusSelect = abebeRow.querySelector(".status-select");

    fireEvent.change(statusSelect, {
      target: { value: "contacted" },
    });

    await waitFor(() => {
      expect(apiRequest).toHaveBeenCalledWith("/leads/1", {
        method: "PUT",
        body: { status: "contacted" },
      });
    });
  });
  it("calls the logout callback from the sidebar", async () => {
    renderDashboard();

    await screen.findByText("Recent Leads");
    fireEvent.click(screen.getByRole("button", { name: /Logout/ }));

    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it("passes the selected theme to Settings", async () => {
    renderDashboard({ theme: "dark" });

    await screen.findByText("Recent Leads");
    fireEvent.click(screen.getByRole("button", { name: /Settings/ }));

    expect(screen.getByText("dark")).toBeInTheDocument();
  });

  it("passes theme changes from Settings to the parent", async () => {
    renderDashboard();

    await screen.findByText("Recent Leads");
    fireEvent.click(screen.getByRole("button", { name: /Settings/ }));
    fireEvent.click(screen.getByRole("button", { name: "Change Theme" }));

    expect(onThemeChange).toHaveBeenCalledWith("dark");
  });

  it("applies the dark theme class", async () => {
    const { container } = renderDashboard({ theme: "dark" });

    await screen.findByText("Recent Leads");

    expect(container.querySelector(".dashboard")).toHaveClass("dark-theme");
  });
});
