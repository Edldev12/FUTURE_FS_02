
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Settings from "../Settings";

describe("Settings Component", () => {
  const admin = {
    id: 1,
    name: "Edlawit Tsegaye",
    email: "admin@example.com",
  };

  const onLogout = vi.fn();
  const onThemeChange = vi.fn();

  const renderSettings = (props = {}) =>
    render(
      <Settings
        admin={admin}
        onLogout={onLogout}
        theme="light"
        onThemeChange={onThemeChange}
        {...props}
      />
    );

  it("renders the Settings heading", () => {
    renderSettings();

    expect(
      screen.getByRole("heading", { name: "Settings" })
    ).toBeInTheDocument();
  });

  it("displays profile information", () => {
    renderSettings();

    expect(screen.getByDisplayValue("Edlawit Tsegaye")).toBeInTheDocument();
    expect(screen.getByDisplayValue("admin@example.com")).toBeInTheDocument();
    expect(screen.getByDisplayValue("1")).toBeInTheDocument();
  });

  it("displays the administrator's first initial", () => {
    renderSettings();

    expect(screen.getByText("E")).toBeInTheDocument();
  });

  it("displays a default avatar initial when the name is empty", () => {
    renderSettings({
      admin: { id: 1, name: "", email: "admin@example.com" },
    });

    expect(screen.getByText("A")).toBeInTheDocument();
  });

  it("renders profile fields as read-only", () => {
    renderSettings();

    expect(screen.getByDisplayValue("Edlawit Tsegaye")).toHaveAttribute(
      "readonly"
    );
    expect(screen.getByDisplayValue("admin@example.com")).toHaveAttribute(
      "readonly"
    );
    expect(screen.getByDisplayValue("1")).toHaveAttribute("readonly");
  });

  it("displays the current theme", () => {
    renderSettings();

    expect(screen.getByLabelText("Theme")).toHaveValue("light");
  });

  it("calls onThemeChange when the theme changes", () => {
    renderSettings();

    fireEvent.change(screen.getByLabelText("Theme"), {
      target: { value: "dark" },
    });

    expect(onThemeChange).toHaveBeenCalledWith("dark");
  });

  it("calls onLogout when the Logout button is clicked", () => {
    renderSettings();

    fireEvent.click(screen.getByRole("button", { name: "Logout" }));

    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it("renders the Appearance and Account sections", () => {
    renderSettings();

    expect(
      screen.getByRole("heading", { name: "Appearance" })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Account" })
    ).toBeInTheDocument();
  });
});
