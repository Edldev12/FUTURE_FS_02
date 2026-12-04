
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import LeadDetails from "../LeadDetails";

const { apiRequestMock } = vi.hoisted(() => ({
  apiRequestMock: vi.fn(),
}));

vi.mock("../../services/api", () => ({
  apiRequest: apiRequestMock,
}));

describe("LeadDetails Notes", () => {
  const lead = {
    id: 15,
    name: "Abebe Kebede",
    email: "abebe@example.com",
    status: "new",
  };

  beforeEach(() => {
    vi.clearAllMocks();
    apiRequestMock.mockResolvedValue({
      success: true,
      count: 0,
      notes: [],
    });
  });

  it("loads and displays existing notes", async () => {
    apiRequestMock.mockResolvedValueOnce({
      success: true,
      count: 1,
      notes: [
        {
          id: 1,
          note: "Discussed the project proposal.",
          created_at: "2026-12-04T07:00:00.000Z",
        },
      ],
    });

    render(<LeadDetails lead={lead} onClose={vi.fn()} />);

    expect(await screen.findByText("Discussed the project proposal."))
      .toBeInTheDocument();

    expect(apiRequestMock).toHaveBeenCalledWith("/leads/15/notes");
  });

  it("displays an empty message when there are no notes", async () => {
    render(<LeadDetails lead={lead} onClose={vi.fn()} />);

    expect(
      await screen.findByText("No notes yet. Add your first note above.")
    ).toBeInTheDocument();
  });

  it("adds a new note successfully", async () => {
    apiRequestMock
      .mockResolvedValueOnce({
        success: true,
        notes: [],
      })
      .mockResolvedValueOnce({
        success: true,
        message: "Note added successfully.",
        note: {
          id: 2,
          lead_id: 15,
          note: "Follow up with the client tomorrow.",
          created_at: "2026-12-04T08:00:00.000Z",
        },
      });

    render(<LeadDetails lead={lead} onClose={vi.fn()} />);

    fireEvent.change(screen.getByRole("textbox", { name: "Write a note" }), {
      target: { value: "Follow up with the client tomorrow." },
    });

    fireEvent.click(screen.getByRole("button", { name: "Add Note" }));

    expect(
      await screen.findByText("Follow up with the client tomorrow.")
    ).toBeInTheDocument();

    expect(apiRequestMock).toHaveBeenLastCalledWith("/leads/15/notes", {
      method: "POST",
      body: { note: "Follow up with the client tomorrow." },
    });
  });

  it("does not submit an empty note", async () => {
    render(<LeadDetails lead={lead} onClose={vi.fn()} />);

    await screen.findByText("No notes yet. Add your first note above.");

    expect(screen.getByRole("button", { name: "Add Note" }))
      .toBeDisabled();
  });

  it("deletes a note successfully", async () => {
    apiRequestMock
      .mockResolvedValueOnce({
        success: true,
        count: 1,
        notes: [
          {
            id: 5,
            note: "Remove this note.",
            created_at: "2026-12-04T07:00:00.000Z",
          },
        ],
      })
      .mockResolvedValueOnce({
        success: true,
        message: "Note deleted successfully.",
      });

    render(<LeadDetails lead={lead} onClose={vi.fn()} />);

    expect(await screen.findByText("Remove this note."))
      .toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Delete note 5" }));

    await waitFor(() => {
      expect(screen.queryByText("Remove this note.")).not.toBeInTheDocument();
    });

    expect(apiRequestMock).toHaveBeenLastCalledWith(
      "/leads/15/notes/5",
      { method: "DELETE" }
    );
  });

  it("displays an error when notes cannot be loaded", async () => {
    apiRequestMock.mockRejectedValueOnce(
      new Error("Unable to load notes.")
    );

    render(<LeadDetails lead={lead} onClose={vi.fn()} />);

    expect(await screen.findByRole("alert"))
      .toHaveTextContent("Unable to load notes.");
  });
});
