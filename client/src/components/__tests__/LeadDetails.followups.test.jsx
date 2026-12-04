
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import LeadDetails from "../LeadDetails";

const { apiRequestMock } = vi.hoisted(() => ({
  apiRequestMock: vi.fn(),
}));

vi.mock("../../services/api", () => ({
  apiRequest: apiRequestMock,
}));

describe("LeadDetails Follow-ups", () => {
  const lead = {
    id: 15,
    name: "Abebe Kebede",
    email: "abebe@example.com",
    status: "new",
  };

  beforeEach(() => {
    vi.clearAllMocks();

    apiRequestMock.mockImplementation((endpoint) => {
      if (endpoint.endsWith("/notes")) {
        return Promise.resolve({
          success: true,
          notes: [],
        });
      }

      if (endpoint.endsWith("/followups")) {
        return Promise.resolve({
          success: true,
          followups: [],
        });
      }

      return Promise.resolve({ success: true });
    });
  });

  it("loads and displays existing follow-ups", async () => {
    apiRequestMock.mockImplementation((endpoint) => {
      if (endpoint.endsWith("/notes")) {
        return Promise.resolve({ success: true, notes: [] });
      }

      return Promise.resolve({
        success: true,
        followups: [
          {
            id: 1,
            description: "Call the client about the proposal.",
            followup_date: "2026-12-10T07:00:00.000Z",
            status: "pending",
          },
        ],
      });
    });

    render(<LeadDetails lead={lead} onClose={vi.fn()} />);

    expect(
      await screen.findByText("Call the client about the proposal.")
    ).toBeInTheDocument();

    expect(apiRequestMock).toHaveBeenCalledWith(
      "/leads/15/followups"
    );
  });

  it("displays an empty message when there are no follow-ups", async () => {
    render(<LeadDetails lead={lead} onClose={vi.fn()} />);

    expect(
      await screen.findByText("No follow-ups scheduled yet.")
    ).toBeInTheDocument();
  });

  it("schedules a new follow-up successfully", async () => {
    apiRequestMock.mockImplementation((endpoint, options) => {
      if (endpoint.endsWith("/notes")) {
        return Promise.resolve({ success: true, notes: [] });
      }

      if (endpoint.endsWith("/followups") && !options) {
        return Promise.resolve({ success: true, followups: [] });
      }

      if (
        endpoint.endsWith("/followups") &&
        options?.method === "POST"
      ) {
        return Promise.resolve({
          success: true,
          followup: {
            id: 2,
            description: "Discuss the pricing with the client.",
            followup_date: "2026-12-10T07:00:00.000Z",
            status: "pending",
          },
        });
      }

      return Promise.resolve({ success: true });
    });

    render(<LeadDetails lead={lead} onClose={vi.fn()} />);

    const dateInput = await screen.findByLabelText("Date and time");

    fireEvent.change(dateInput, {
      target: { value: "2026-12-10T10:00" },
    });

    fireEvent.change(
      screen.getByLabelText("Description"),
      {
        target: {
          value: "Discuss the pricing with the client.",
        },
      }
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Schedule Follow-up" })
    );

    expect(
      await screen.findByText("Discuss the pricing with the client.")
    ).toBeInTheDocument();

    expect(apiRequestMock).toHaveBeenCalledWith(
      "/leads/15/followups",
      {
        method: "POST",
        body: {
          followup_date: "2026-12-10T10:00",
          description: "Discuss the pricing with the client.",
        },
      }
    );
  });

  it("does not schedule an empty follow-up", async () => {
    render(<LeadDetails lead={lead} onClose={vi.fn()} />);

    await screen.findByText("No follow-ups scheduled yet.");

    expect(
      screen.getByRole("button", { name: "Schedule Follow-up" })
    ).toBeDisabled();
  });

  it("marks a pending follow-up as completed", async () => {
    apiRequestMock.mockImplementation((endpoint, options) => {
      if (endpoint.endsWith("/notes")) {
        return Promise.resolve({ success: true, notes: [] });
      }

      if (endpoint.endsWith("/followups") && !options) {
        return Promise.resolve({
          success: true,
          followups: [
            {
              id: 3,
              description: "Contact the client.",
              followup_date: "2026-12-10T07:00:00.000Z",
              status: "pending",
            },
          ],
        });
      }

      if (options?.method === "PUT") {
        return Promise.resolve({
          success: true,
          followup: {
            id: 3,
            description: "Contact the client.",
            followup_date: "2026-12-10T07:00:00.000Z",
            status: "completed",
          },
        });
      }

      return Promise.resolve({ success: true });
    });

    render(<LeadDetails lead={lead} onClose={vi.fn()} />);

    await screen.findByText("Contact the client.");

    fireEvent.click(
      screen.getByRole("button", { name: "Complete" })
    );

    await waitFor(() => {
      expect(screen.getByText("completed")).toBeInTheDocument();
    });

    expect(apiRequestMock).toHaveBeenCalledWith(
      "/leads/15/followups/3",
      {
        method: "PUT",
        body: { status: "completed" },
      }
    );
  });

  it("reopens a completed follow-up", async () => {
    apiRequestMock.mockImplementation((endpoint, options) => {
      if (endpoint.endsWith("/notes")) {
        return Promise.resolve({ success: true, notes: [] });
      }

      if (endpoint.endsWith("/followups") && !options) {
        return Promise.resolve({
          success: true,
          followups: [
            {
              id: 4,
              description: "Review the proposal.",
              followup_date: "2026-12-10T07:00:00.000Z",
              status: "completed",
            },
          ],
        });
      }

      if (options?.method === "PUT") {
        return Promise.resolve({
          success: true,
          followup: {
            id: 4,
            description: "Review the proposal.",
            followup_date: "2026-12-10T07:00:00.000Z",
            status: "pending",
          },
        });
      }

      return Promise.resolve({ success: true });
    });

    render(<LeadDetails lead={lead} onClose={vi.fn()} />);

    await screen.findByText("Review the proposal.");

    fireEvent.click(
      screen.getByRole("button", { name: "Reopen" })
    );

    await waitFor(() => {
      expect(screen.getByText("pending")).toBeInTheDocument();
    });

    expect(apiRequestMock).toHaveBeenCalledWith(
      "/leads/15/followups/4",
      {
        method: "PUT",
        body: { status: "pending" },
      }
    );
  });

  it("deletes a follow-up successfully", async () => {
    apiRequestMock.mockImplementation((endpoint, options) => {
      if (endpoint.endsWith("/notes")) {
        return Promise.resolve({ success: true, notes: [] });
      }

      if (endpoint.endsWith("/followups") && !options) {
        return Promise.resolve({
          success: true,
          followups: [
            {
              id: 5,
              description: "Delete this follow-up.",
              followup_date: "2026-12-10T07:00:00.000Z",
              status: "pending",
            },
          ],
        });
      }

      return Promise.resolve({ success: true });
    });

    render(<LeadDetails lead={lead} onClose={vi.fn()} />);

    expect(
      await screen.findByText("Delete this follow-up.")
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Delete follow-up 5",
      })
    );

    await waitFor(() => {
      expect(
        screen.queryByText("Delete this follow-up.")
      ).not.toBeInTheDocument();
    });

    expect(apiRequestMock).toHaveBeenCalledWith(
      "/leads/15/followups/5",
      { method: "DELETE" }
    );
  });

  it("displays an error when follow-ups cannot be loaded", async () => {
    apiRequestMock.mockImplementation((endpoint) => {
      if (endpoint.endsWith("/notes")) {
        return Promise.resolve({ success: true, notes: [] });
      }

      return Promise.reject(
        new Error("Unable to load follow-ups.")
      );
    });

    render(<LeadDetails lead={lead} onClose={vi.fn()} />);

    expect(await screen.findByRole("alert"))
      .toHaveTextContent("Unable to load follow-ups.");
  });
});
