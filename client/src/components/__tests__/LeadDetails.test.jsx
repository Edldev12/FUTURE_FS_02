
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import LeadDetails from "../LeadDetails";

describe("LeadDetails Component", () => {
  const onClose = vi.fn();

  const lead = {
    id: 12,
    name: "Abebe Kebede",
    email: "abebe@example.com",
    phone: "0912345678",
    source: "Website",
    status: "contacted",
    created_at: "2026-12-01T10:00:00.000Z",
  };

  const renderComponent = (leadData = lead) =>
    render(<LeadDetails lead={leadData} onClose={onClose} />);

  it("renders the Lead Details heading", () => {
    renderComponent();

    expect(
      screen.getByRole("heading", { name: "Lead Details" })
    ).toBeInTheDocument();
  });

  it("does not render when lead is null", () => {
    const { container } = renderComponent(null);

    expect(container.firstChild).toBeNull();
  });

  it("displays the lead name and email", () => {
    renderComponent();

    expect(screen.getByRole("heading", { name: "Abebe Kebede" })).toBeInTheDocument();
    expect(screen.getByText("abebe@example.com")).toBeInTheDocument();
  });

  it("displays the first letter of the lead name as avatar", () => {
    renderComponent();

    expect(screen.getByText("A", { selector: ".lead-details-avatar" })).toBeInTheDocument();
  });

  it("displays all lead information", () => {
    renderComponent();

    expect(screen.getByText("0912345678")).toBeInTheDocument();
    expect(screen.getByText("Website")).toBeInTheDocument();
    expect(screen.getByText("contacted")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
  });

  it("displays fallback text when optional information is missing", () => {
    renderComponent({
      id: 13,
      name: "Sara Ali",
      email: "sara@example.com",
      status: "new",
    });

    expect(screen.getAllByText("Not provided")).toHaveLength(2);
    expect(screen.getByText("Not available")).toBeInTheDocument();
  });

  it("formats the lead creation date", () => {
    renderComponent();

    const expectedDate = new Date(lead.created_at).toLocaleDateString();

    expect(screen.getByText(expectedDate)).toBeInTheDocument();
  });

  it("applies the correct status class", () => {
    renderComponent();

    const status = screen.getByText("contacted");

    expect(status).toHaveClass("status-badge");
    expect(status).toHaveClass("contacted");
  });

  it("closes when the close icon is clicked", () => {
    renderComponent();

    fireEvent.click(
      screen.getByRole("button", { name: "Close lead details" })
    );

    expect(onClose).toHaveBeenCalledOnce();
  });

  it("closes when the footer Close button is clicked", () => {
    renderComponent();

    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(onClose).toHaveBeenCalledOnce();
  });

  it("closes when the overlay is clicked but not when modal content is clicked", () => {
    const { container } = renderComponent();

    fireEvent.click(screen.getByRole("heading", { name: "Lead Details" }));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(container.querySelector(".lead-details-overlay"));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
