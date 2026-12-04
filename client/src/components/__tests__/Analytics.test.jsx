
import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import Analytics from "../Analytics";

describe("Analytics Component", () => {
  const leads = [
    {
      id: 1,
      name: "Abebe",
      status: "new",
      created_at: new Date().toISOString(),
    },
    {
      id: 2,
      name: "Sara",
      status: "contacted",
      created_at: new Date().toISOString(),
    },
    {
      id: 3,
      name: "Dawit",
      status: "converted",
      created_at: new Date().toISOString(),
    },
    {
      id: 4,
      name: "Marta",
      status: "converted",
      created_at: new Date().toISOString(),
    },
  ];

  it("renders the Analytics heading", () => {
    render(<Analytics leads={leads} loading={false} />);

    expect(
      screen.getByRole("heading", { name: "Analytics" })
    ).toBeInTheDocument();
  });

  it("displays the loading message when loading is true", () => {
    render(<Analytics leads={[]} loading={true} />);

    expect(screen.getByText("Loading analytics...")).toBeInTheDocument();
    expect(screen.queryByText("Lead Performance")).not.toBeInTheDocument();
  });

  it("calculates the correct lead conversion rate", () => {
    const { container } = render(
      <Analytics leads={leads} loading={false} />
    );

    expect(
      container.querySelector(".conversion-card .analytics-number")
    ).toHaveTextContent("50.0%");
  });

  it("displays the correct new lead percentage", () => {
    const { container } = render(
      <Analytics leads={leads} loading={false} />
    );

    const newItem = container.querySelector(".new-fill");
    expect(newItem).toHaveStyle({ width: "25%" });
  });

  it("displays the correct contacted lead percentage", () => {
    const { container } = render(
      <Analytics leads={leads} loading={false} />
    );

    const contactedItem = container.querySelector(".contacted-fill");
    expect(contactedItem).toHaveStyle({ width: "25%" });
  });

  it("displays the lead status distribution section", () => {
    render(<Analytics leads={leads} loading={false} />);

    expect(
      screen.getByRole("heading", { name: "Lead Status Distribution" })
    ).toBeInTheDocument();

    expect(screen.getByText("New")).toBeInTheDocument();
    expect(screen.getByText("Contacted")).toBeInTheDocument();
    expect(screen.getByText("Converted")).toBeInTheDocument();
  });

  it("handles an empty leads array without errors", () => {
    const { container } = render(
      <Analytics leads={[]} loading={false} />
    );

    expect(
      container.querySelector(".conversion-card .analytics-number")
    ).toHaveTextContent("0%");

    expect(screen.getByText("Lead Growth")).toBeInTheDocument();
  });

  it("renders six monthly growth columns", () => {
    const { container } = render(
      <Analytics leads={leads} loading={false} />
    );

    expect(
      container.querySelectorAll(".growth-column")
    ).toHaveLength(6);
  });

  it("displays the lead growth description", () => {
    render(<Analytics leads={leads} loading={false} />);

    expect(
      screen.getByText("Leads created over the last six months.")
    ).toBeInTheDocument();
  });

  it("displays the correct current-month lead count", () => {
    const { container } = render(
      <Analytics leads={leads} loading={false} />
    );

    const currentMonth = new Date().toLocaleString("en-US", {
      month: "short",
    });

    const monthColumn = Array.from(
      container.querySelectorAll(".growth-column")
    ).find(
      (column) =>
        column.querySelector(".growth-month").textContent === currentMonth
    );

    expect(monthColumn).toBeInTheDocument();
    expect(
      within(monthColumn).getByText("4")
    ).toBeInTheDocument();
  });
});
