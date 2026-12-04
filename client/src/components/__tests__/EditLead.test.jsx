
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import EditLead from "../EditLead";
import { apiRequest } from "../../services/api";

vi.mock("../../services/api", () => ({
  apiRequest: vi.fn(),
}));

describe("EditLead Component", () => {
  const onClose = vi.fn();
  const onLeadUpdated = vi.fn();

  const lead = {
    id: 5,
    name: "Abebe Kebede",
    email: "abebe@example.com",
    phone: "0912345678",
    source: "Website",
    status: "contacted",
  };

  beforeEach(() => {
    vi.clearAllMocks();
    apiRequest.mockResolvedValue({ success: true });
  });

  const renderComponent = (leadData = lead) =>
    render(
      <EditLead
        lead={leadData}
        onClose={onClose}
        onLeadUpdated={onLeadUpdated}
      />
    );

  it("renders the Edit Lead heading", () => {
    renderComponent();

    expect(
      screen.getByRole("heading", { name: "Edit Lead" })
    ).toBeInTheDocument();
  });

  it("pre-fills all form fields with existing lead information", () => {
    renderComponent();

    expect(screen.getByLabelText(/Full Name/i)).toHaveValue("Abebe Kebede");
    expect(screen.getByLabelText(/Email Address/i)).toHaveValue("abebe@example.com");
    expect(screen.getByLabelText(/Phone Number/i)).toHaveValue("0912345678");
    expect(screen.getByLabelText(/Lead Source/i)).toHaveValue("Website");
    expect(screen.getByLabelText(/Status/i)).toHaveValue("contacted");
  });

  it("uses empty values and new status when optional lead fields are missing", () => {
    renderComponent({
      id: 6,
      name: "Sara Ali",
      email: "sara@example.com",
    });

    expect(screen.getByLabelText(/Full Name/i)).toHaveValue("Sara Ali");
    expect(screen.getByLabelText(/Email Address/i)).toHaveValue("sara@example.com");
    expect(screen.getByLabelText(/Phone Number/i)).toHaveValue("");
    expect(screen.getByLabelText(/Lead Source/i)).toHaveValue("");
    expect(screen.getByLabelText(/Status/i)).toHaveValue("new");
  });

  it("updates form fields when the user types", () => {
    renderComponent();

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Abebe Updated" },
    });

    expect(screen.getByLabelText(/Full Name/i)).toHaveValue("Abebe Updated");
  });

  it("requires name and email fields", () => {
    renderComponent();

    expect(screen.getByLabelText(/Full Name/i)).toBeRequired();
    expect(screen.getByLabelText(/Email Address/i)).toBeRequired();
  });

  it("closes the modal when the close button is clicked", () => {
    renderComponent();

    fireEvent.click(screen.getByRole("button", { name: "Close form" }));

    expect(onClose).toHaveBeenCalledOnce();
  });

  it("closes the modal when Cancel is clicked", () => {
    renderComponent();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onClose).toHaveBeenCalledOnce();
  });

  it("closes the modal when the overlay is clicked", () => {
    const { container } = renderComponent();

    fireEvent.click(container.querySelector(".lead-modal-overlay"));

    expect(onClose).toHaveBeenCalledOnce();
  });

  it("does not close the modal when its content is clicked", () => {
    renderComponent();

    fireEvent.click(screen.getByRole("heading", { name: "Edit Lead" }));

    expect(onClose).not.toHaveBeenCalled();
  });

  it("updates the lead successfully", async () => {
    renderComponent();

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Abebe Updated" },
    });

    fireEvent.change(screen.getByLabelText(/Status/i), {
      target: { value: "converted" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Update Lead" }));

    await waitFor(() => {
      expect(apiRequest).toHaveBeenCalledWith("/leads/5", {
        method: "PUT",
        body: {
          name: "Abebe Updated",
          email: "abebe@example.com",
          phone: "0912345678",
          source: "Website",
          status: "converted",
        },
      });

      expect(onLeadUpdated).toHaveBeenCalledOnce();
      expect(onClose).toHaveBeenCalledOnce();
    });
  });

  it("displays an API error when updating the lead fails", async () => {
    apiRequest.mockRejectedValue(new Error("Unable to update lead"));

    renderComponent();

    fireEvent.click(screen.getByRole("button", { name: "Update Lead" }));

    expect(
      await screen.findByText("Unable to update lead")
    ).toBeInTheDocument();

    expect(onLeadUpdated).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("does not close the modal when the API update fails", async () => {
    apiRequest.mockRejectedValue(new Error("Server error"));

    renderComponent();

    fireEvent.click(screen.getByRole("button", { name: "Update Lead" }));

    await screen.findByText("Server error");

    expect(onClose).not.toHaveBeenCalled();
  });
});
