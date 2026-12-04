
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Login from "../Login";
import { apiRequest } from "../../services/api";

vi.mock("../../services/api", () => ({
  apiRequest: vi.fn(),
}));

describe("Login Component", () => {
  const mockAdmin = {
    id: 1,
    name: "Admin",
    email: "admin@example.com",
  };

  const mockOnLogin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("renders the login form", () => {
    render(<Login onLogin={mockOnLogin} />);

    expect(
      screen.getByRole("heading", { name: "Admin Login" })
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Sign In" })
    ).toBeInTheDocument();
  });

  it("allows users to enter email and password", () => {
    render(<Login onLogin={mockOnLogin} />);

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "admin@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    expect(screen.getByLabelText(/email address/i)).toHaveValue(
      "admin@example.com"
    );

    expect(screen.getByLabelText(/password/i)).toHaveValue(
      "password123"
    );
  });

  it("does not submit when required fields are empty", () => {
    render(<Login onLogin={mockOnLogin} />);

    const form = screen.getByRole("button", {
      name: "Sign In",
    }).closest("form");

    expect(form).toBeInvalid();
    expect(apiRequest).not.toHaveBeenCalled();
  });

  it("logs in successfully and stores admin information", async () => {
    apiRequest.mockResolvedValue({
      token: "test-token",
      admin: mockAdmin,
    });

    render(<Login onLogin={mockOnLogin} />);

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "admin@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() => {
      expect(apiRequest).toHaveBeenCalledWith("/auth/login", {
        method: "POST",
        body: {
          email: "admin@example.com",
          password: "password123",
        },
      });

      expect(localStorage.getItem("crm_token")).toBe("test-token");

      expect(JSON.parse(localStorage.getItem("crm_admin"))).toEqual(
        mockAdmin
      );

      expect(mockOnLogin).toHaveBeenCalledWith(mockAdmin);
    });
  });

  it("displays an error when login fails", async () => {
    apiRequest.mockRejectedValue(new Error("Invalid credentials"));

    render(<Login onLogin={mockOnLogin} />);

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "admin@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "wrongpassword" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(
      await screen.findByText("Invalid credentials")
    ).toBeInTheDocument();

    expect(mockOnLogin).not.toHaveBeenCalled();
  });
});
