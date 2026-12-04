
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { fireEvent } from "@testing-library/react";
import Leads from "../Leads";

const mockLeads = [
  {
    id: 1,
    name: "Abebe Kebede",
    email: "abebe@example.com",
    phone: "0911223344",
    source: "Website",
    status: "new",
    created_at: "2026-12-01T10:00:00.000Z",
  },
  {
    id: 2,
    name: "Sara Ali",
    email: "sara@example.com",
    phone: "0922334455",
    source: "Referral",
    status: "contacted",
    created_at: "2026-12-02T10:00:00.000Z",
  },
  {
    id: 3,
    name: "Dawit Bekele",
    email: "dawit@example.com",
    phone: "0933445566",
    source: "Social Media",
    status: "converted",
    created_at: "2026-12-03T10:00:00.000Z",
  },
];

const defaultProps = {
  leads: mockLeads,
  loading: false,
  error: "",
  searchTerm: "",
  setSearchTerm: vi.fn(),
  statusFilter: "all",
  setStatusFilter: vi.fn(),
  sortBy: "newest",
  setSortBy: vi.fn(),
  paginatedLeads: mockLeads,
  leadsPerPage: 5,
  setLeadsPerPage: vi.fn(),
  currentPage: 1,
  setCurrentPage: vi.fn(),
  totalPages: 1,
  onAddLead: vi.fn(),
  onRefresh: vi.fn(),
  onEditLead: vi.fn(),
  onDeleteLead: vi.fn(),
  onViewLead: vi.fn(),
  onStatusChange: vi.fn(),
  deletingLeadId: null,
};

describe("Leads Component", () => {
  it("renders the leads page heading", () => {
    render(<Leads {...defaultProps} />);

    expect(
      screen.getByRole("heading", { name: "All Leads" })
    ).toBeInTheDocument();

    expect(screen.getByText("Lead Directory")).toBeInTheDocument();
  });

  it("displays all lead records", () => {
    render(<Leads {...defaultProps} />);

    expect(screen.getByText("Abebe Kebede")).toBeInTheDocument();
    expect(screen.getByText("Sara Ali")).toBeInTheDocument();
    expect(screen.getByText("Dawit Bekele")).toBeInTheDocument();
  });

  it("displays correct lead summary counts", () => {
    render(<Leads {...defaultProps} />);

    const summary = document.querySelector(".leads-summary");
    const cards = summary.querySelectorAll("div");

    expect(cards[0]).toHaveTextContent("Total Leads");
    expect(cards[0]).toHaveTextContent("3");

    expect(cards[1]).toHaveTextContent("New");
    expect(cards[1]).toHaveTextContent("1");

    expect(cards[2]).toHaveTextContent("Contacted");
    expect(cards[2]).toHaveTextContent("1");

    expect(cards[3]).toHaveTextContent("Converted");
    expect(cards[3]).toHaveTextContent("1");
  });
  it("displays the loading state", () => {
    render(
      <Leads
        {...defaultProps}
        loading={true}
      />
    );

    expect(screen.getByText("Loading leads...")).toBeInTheDocument();

    const summary = document.querySelector(".leads-summary");
    expect(summary.querySelectorAll("strong")).toHaveLength(4);

    summary.querySelectorAll("strong").forEach((item) => {
      expect(item).toHaveTextContent("...");
    });
  });

  it("displays the error state", () => {
    render(
      <Leads
        {...defaultProps}
        error="Server error"
      />
    );

    expect(
      screen.getByText("Unable to load leads")
    ).toBeInTheDocument();
  });

  it("displays an empty state when there are no leads", () => {
    render(
      <Leads
        {...defaultProps}
        leads={[]}
        paginatedLeads={[]}
      />
    );

    expect(screen.getByText("No leads found")).toBeInTheDocument();
    expect(
      screen.getByText("Add your first lead to get started.")
    ).toBeInTheDocument();
  });
  it("updates the search input and resets the page", () => {
    render(
      <Leads
        {...defaultProps}
        currentPage={2}
      />
    );

    fireEvent.change(
      screen.getByPlaceholderText("Search by name or email..."),
      { target: { value: "Abebe" } }
    );

    expect(defaultProps.setSearchTerm).toHaveBeenCalledWith("Abebe");
    expect(defaultProps.setCurrentPage).toHaveBeenCalledWith(1);
  });

  it("updates the status filter and resets the page", () => {
    render(<Leads {...defaultProps} />);

    fireEvent.change(screen.getAllByRole("combobox")[0], {
      target: { value: "contacted" },
    });

    expect(defaultProps.setStatusFilter).toHaveBeenCalledWith("contacted");
    expect(defaultProps.setCurrentPage).toHaveBeenCalledWith(1);
  });

  it("updates sorting and resets the page", () => {
    render(<Leads {...defaultProps} />);

    fireEvent.change(screen.getAllByRole("combobox")[1], {
      target: { value: "name-asc" },
    });

    expect(defaultProps.setSortBy).toHaveBeenCalledWith("name-asc");
    expect(defaultProps.setCurrentPage).toHaveBeenCalledWith(1);
  });

  it("calls the Add Lead callback", () => {
    render(<Leads {...defaultProps} />);

    fireEvent.click(screen.getByRole("button", { name: "+ Add Lead" }));

    expect(defaultProps.onAddLead).toHaveBeenCalledTimes(1);
  });

  it("calls the Refresh callback", () => {
    render(<Leads {...defaultProps} />);

    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));

    expect(defaultProps.onRefresh).toHaveBeenCalledTimes(1);
  });

  it("calls the Edit, Delete, and View callbacks", () => {
    render(<Leads {...defaultProps} />);

    fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: "View" })[0]);

    expect(defaultProps.onEditLead).toHaveBeenCalledWith(mockLeads[0]);
    expect(defaultProps.onDeleteLead).toHaveBeenCalledWith(mockLeads[0]);
    expect(defaultProps.onViewLead).toHaveBeenCalledWith(mockLeads[0]);
  });

  it("calls the status change callback", () => {
    render(<Leads {...defaultProps} />);

    const statusSelects = document.querySelectorAll(".status-select");

    fireEvent.change(statusSelects[0], {
      target: { value: "converted" },
    });

    expect(defaultProps.onStatusChange).toHaveBeenCalledWith(
      mockLeads[0],
      "converted"
    );
  });

  it("changes rows per page and resets the page", () => {
    render(<Leads {...defaultProps} />);

    const rowsPerPageSelect = document.querySelector(
      ".pagination-size select"
    );

    fireEvent.change(rowsPerPageSelect, {
      target: { value: "10" },
    });

    expect(defaultProps.setLeadsPerPage).toHaveBeenCalledWith(10);
    expect(defaultProps.setCurrentPage).toHaveBeenCalledWith(1);
  });

  it("moves to the next page", () => {
    render(
      <Leads
        {...defaultProps}
        currentPage={1}
        totalPages={2}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(defaultProps.setCurrentPage).toHaveBeenCalled();
    expect(defaultProps.setCurrentPage.mock.calls.at(-1)[0](1)).toBe(2);
  });
});
