
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import LoadingScreen from "../LoadingScreen";

describe("LoadingScreen Component", () => {
  it("renders the Future CRM heading", () => {
    render(<LoadingScreen />);

    expect(
      screen.getByRole("heading", { name: "Future CRM" })
    ).toBeInTheDocument();
  });

  it("renders the CRM logo", () => {
    const { container } = render(<LoadingScreen />);

    expect(container.querySelector(".loading-logo")).toHaveTextContent("FC");
  });

  it("renders the application description", () => {
    render(<LoadingScreen />);

    expect(
      screen.getByText("Client Lead Management System")
    ).toBeInTheDocument();
  });

  it("renders the loading message", () => {
    render(<LoadingScreen />);

    expect(
      screen.getByText("Preparing your workspace...")
    ).toBeInTheDocument();
  });

  it("uses the light theme by default", () => {
    const { container } = render(<LoadingScreen />);

    expect(container.querySelector(".loading-screen")).toHaveClass("light");
  });

  it("applies the dark theme when provided", () => {
    const { container } = render(<LoadingScreen theme="dark" />);

    expect(container.querySelector(".loading-screen")).toHaveClass("dark");
  });

  it("renders the loading spinner", () => {
    const { container } = render(<LoadingScreen />);

    expect(container.querySelector(".loading-spinner")).toBeInTheDocument();
  });
});
