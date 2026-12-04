
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import AddLead from "../AddLead";
import { apiRequest } from "../../services/api";

vi.mock("../../services/api", () => ({
  apiRequest: vi.fn(),
}));

describe("AddLead Component", () => {
  const onClose = vi.fn();
  const onLeadAdded = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    apiRequest.mockResolvedValue({ success: true });
  });

  const renderComponent = () =>
    render(<AddLead onClose={onClose} onLeadAdded={onLeadAdded} />);

  const fillRequiredFields = () => {
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Abebe Kebede" },
    });

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "abebe@example.com" },
    });
  };

  it("renders the Add New Lead heading", () => {
    renderComponent();
    expect(screen.getByRole("heading", { name: "Add New Lead" })).toBeInTheDocument();
  });

  it("renders all five form fields", () => {
    renderComponent();

    expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Phone Number/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Lead Source/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Status/i)).toBeInTheDocument();
  });

  it("sets the default status to new", () => {
    renderComponent();
    expect(screen.getByLabelText(/Status/i)).toHaveValue("new");
  });

  it("updates form fields when the user types", () => {
    renderComponent();

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Sara Ali" },
    });

    expect(screen.getByLabelText(/Full Name/i)).toHaveValue("Sara Ali");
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

    fireEvent.click(screen.getByRole("heading", { name: "Add New Lead" }));

    expect(onClose).not.toHaveBeenCalled();
  });

  it("submits the lead successfully", async () => {
    renderComponent();
    fillRequiredFields();

    fireEvent.change(screen.getByLabelText(/Phone Number/i), {
      target: { value: "0912345678" },
    });

    fireEvent.change(screen.getByLabelText(/Lead Source/i), {
      target: { value: "Website" },
    });

    fireEvent.change(screen.getByLabelText(/Status/i), {
      target: { value: "contacted" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Save Lead" }));

    await waitFor(() => {
      expect(apiRequest).toHaveBeenCalledWith("/leads", {
        method: "POST",
        body: {
          name: "Abebe Kebede",
          email: "abebe@example.com",
          phone: "0912345678",
          source: "Website",
          status: "contacted",
        },
      });

      expect(onLeadAdded).toHaveBeenCalledOnce();
      expect(onClose).toHaveBeenCalledOnce();
    });
  });

  it("displays an API error when lead creation fails", async () => {
    apiRequest.mockRejectedValue(new Error("Email already exists"));

    renderComponent();
    fillRequiredFields();

    fireEvent.click(screen.getByRole("button", { name: "Save Lead" }));

    expect(await screen.findByText("Email already exists")).toBeInTheDocument();

    expect(onLeadAdded).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });
});
