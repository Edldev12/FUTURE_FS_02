
import { useEffect, useState } from "react";
import "./LeadDetails.css";
import { apiRequest } from "../services/api";

function LeadDetails({ lead, onClose }) {
  // Notes state
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState("");
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [deletingNoteId, setDeletingNoteId] = useState(null);
  const [notesError, setNotesError] = useState("");

  // Follow-ups state
  const [followups, setFollowups] = useState([]);
  const [followupDate, setFollowupDate] = useState("");
  const [followupDescription, setFollowupDescription] = useState("");
  const [loadingFollowups, setLoadingFollowups] = useState(false);
  const [savingFollowup, setSavingFollowup] = useState(false);
  const [updatingFollowupId, setUpdatingFollowupId] = useState(null);
  const [deletingFollowupId, setDeletingFollowupId] = useState(null);
  const [followupsError, setFollowupsError] = useState("");

  const leadId = lead?.id;

  // Load notes and follow-ups when the selected lead changes.
  useEffect(() => {
    if (!leadId) return;

    let cancelled = false;

    const loadNotes = async () => {
      setLoadingNotes(true);
      setNotesError("");
      setNotes([]);

      try {
        const data = await apiRequest(`/leads/${leadId}/notes`);

        if (!cancelled) {
          setNotes(data.notes || []);
        }
      } catch (error) {
        if (!cancelled) {
          setNotesError(error.message || "Failed to load notes.");
        }
      } finally {
        if (!cancelled) {
          setLoadingNotes(false);
        }
      }
    };

    const loadFollowups = async () => {
      setLoadingFollowups(true);
      setFollowupsError("");
      setFollowups([]);

      try {
        const data = await apiRequest(`/leads/${leadId}/followups`);

        if (!cancelled) {
          setFollowups(data.followups || []);
        }
      } catch (error) {
        if (!cancelled) {
          setFollowupsError(
            error.message || "Failed to load follow-ups."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingFollowups(false);
        }
      }
    };

    loadNotes();
    loadFollowups();

    return () => {
      cancelled = true;
    };
  }, [leadId]);

  if (!lead) return null;

  // Add a note.
  const handleAddNote = async (event) => {
    event.preventDefault();

    const trimmedNote = noteText.trim();

    if (!trimmedNote) return;

    setSavingNote(true);
    setNotesError("");

    try {
      const data = await apiRequest(`/leads/${lead.id}/notes`, {
        method: "POST",
        body: { note: trimmedNote },
      });

      if (data.note) {
        setNotes((previousNotes) => [
          data.note,
          ...previousNotes,
        ]);
      }

      setNoteText("");
    } catch (error) {
      setNotesError(error.message || "Failed to save note.");
    } finally {
      setSavingNote(false);
    }
  };

  // Delete a note.
  const handleDeleteNote = async (noteId) => {
    setDeletingNoteId(noteId);
    setNotesError("");

    try {
      await apiRequest(`/leads/${lead.id}/notes/${noteId}`, {
        method: "DELETE",
      });

      setNotes((previousNotes) =>
        previousNotes.filter((note) => note.id !== noteId)
      );
    } catch (error) {
      setNotesError(error.message || "Failed to delete note.");
    } finally {
      setDeletingNoteId(null);
    }
  };

  // Schedule a follow-up.
  const handleAddFollowup = async (event) => {
    event.preventDefault();

    const trimmedDescription = followupDescription.trim();

    if (!followupDate || !trimmedDescription) return;

    setSavingFollowup(true);
    setFollowupsError("");

    try {
      const data = await apiRequest(
        `/leads/${lead.id}/followups`,
        {
          method: "POST",
          body: {
            followup_date: followupDate,
            description: trimmedDescription,
          },
        }
      );

      if (data.followup) {
        setFollowups((previousFollowups) =>
          [...previousFollowups, data.followup].sort(
            (a, b) =>
              new Date(a.followup_date) -
              new Date(b.followup_date)
          )
        );
      }

      setFollowupDate("");
      setFollowupDescription("");
    } catch (error) {
      setFollowupsError(
        error.message || "Failed to schedule follow-up."
      );
    } finally {
      setSavingFollowup(false);
    }
  };

  // Change follow-up status.
  const handleUpdateFollowup = async (followupId, status) => {
    setUpdatingFollowupId(followupId);
    setFollowupsError("");

    try {
      const data = await apiRequest(
        `/leads/${lead.id}/followups/${followupId}`,
        {
          method: "PUT",
          body: { status },
        }
      );

      if (data.followup) {
        setFollowups((previousFollowups) =>
          previousFollowups.map((followup) =>
            followup.id === followupId
              ? data.followup
              : followup
          )
        );
      }
    } catch (error) {
      setFollowupsError(
        error.message || "Failed to update follow-up."
      );
    } finally {
      setUpdatingFollowupId(null);
    }
  };

  // Delete a follow-up.
  const handleDeleteFollowup = async (followupId) => {
    setDeletingFollowupId(followupId);
    setFollowupsError("");

    try {
      await apiRequest(
        `/leads/${lead.id}/followups/${followupId}`,
        { method: "DELETE" }
      );

      setFollowups((previousFollowups) =>
        previousFollowups.filter(
          (followup) => followup.id !== followupId
        )
      );
    } catch (error) {
      setFollowupsError(
        error.message || "Failed to delete follow-up."
      );
    } finally {
      setDeletingFollowupId(null);
    }
  };

  return (
    <div className="lead-details-overlay" onClick={onClose}>
      <section
        className="lead-details-card"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="lead-details-header">
          <div>
            <p>CLIENT INFORMATION</p>
            <h2>Lead Details</h2>
          </div>

          <button
            className="lead-details-close"
            onClick={onClose}
            aria-label="Close lead details"
          >
            ×
          </button>
        </div>

        <div className="lead-details-profile">
          <div className="lead-details-avatar">
            {lead.name?.charAt(0).toUpperCase()}
          </div>

          <div>
            <h3>{lead.name}</h3>
            <p>{lead.email}</p>
          </div>
        </div>

        <div className="lead-details-information">
          <div>
            <span>Phone Number</span>
            <strong>{lead.phone || "Not provided"}</strong>
          </div>

          <div>
            <span>Lead Source</span>
            <strong>{lead.source || "Not provided"}</strong>
          </div>

          <div>
            <span>Status</span>
            <strong className={`status-badge ${lead.status}`}>
              {lead.status}
            </strong>
          </div>

          <div>
            <span>Date Added</span>
            <strong>
              {lead.created_at
                ? new Date(lead.created_at).toLocaleDateString()
                : "Not available"}
            </strong>
          </div>

          <div>
            <span>Lead ID</span>
            <strong>{lead.id}</strong>
          </div>
        </div>

        {/* Notes Section */}
        <div className="lead-notes-section">
          <div className="lead-notes-header">
            <div>
              <h3>Notes</h3>
              <p>Keep track of conversations and client updates.</p>
            </div>

            <span className="lead-notes-count">
              {notes.length} {notes.length === 1 ? "Note" : "Notes"}
            </span>
          </div>

          <form className="lead-notes-form" onSubmit={handleAddNote}>
            <textarea
              value={noteText}
              onChange={(event) => setNoteText(event.target.value)}
              placeholder="Write a note about this client..."
              rows={3}
              aria-label="Write a note"
            />

            <button
              type="submit"
              disabled={savingNote || !noteText.trim()}
            >
              {savingNote ? "Saving..." : "Add Note"}
            </button>
          </form>

          {notesError && (
            <p className="lead-notes-error" role="alert">
              {notesError}
            </p>
          )}

          <div className="lead-notes-list">
            {loadingNotes ? (
              <p className="lead-notes-message">Loading notes...</p>
            ) : notes.length === 0 ? (
              <p className="lead-notes-message">
                No notes yet. Add your first note above.
              </p>
            ) : (
              notes.map((note) => (
                <article className="lead-note-item" key={note.id}>
                  <div className="lead-note-content">
                    <p>{note.note}</p>

                    <span>
                      {note.created_at
                        ? new Date(note.created_at).toLocaleString()
                        : "Date unavailable"}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="lead-note-delete"
                    onClick={() => handleDeleteNote(note.id)}
                    disabled={deletingNoteId === note.id}
                    aria-label={`Delete note ${note.id}`}
                  >
                    {deletingNoteId === note.id ? "..." : "Delete"}
                  </button>
                </article>
              ))
            )}
          </div>
        </div>

        {/* Follow-ups Section */}
        <div className="lead-followups-section">
          <div className="lead-followups-header">
            <div>
              <h3>Follow-ups</h3>
              <p>Schedule and track your next client interactions.</p>
            </div>

            <span className="lead-followups-count">
              {followups.length}{" "}
              {followups.length === 1 ? "Follow-up" : "Follow-ups"}
            </span>
          </div>

          <form
            className="lead-followups-form"
            onSubmit={handleAddFollowup}
          >
            <label htmlFor="followup-date">Date and time</label>
            <input
              id="followup-date"
              type="datetime-local"
              value={followupDate}
              onChange={(event) =>
                setFollowupDate(event.target.value)
              }
              required
            />

            <label htmlFor="followup-description">Description</label>
            <textarea
              id="followup-description"
              value={followupDescription}
              onChange={(event) =>
                setFollowupDescription(event.target.value)
              }
              placeholder="What do you need to follow up about?"
              rows={3}
              required
            />

            <button
              type="submit"
              disabled={
                savingFollowup ||
                !followupDate ||
                !followupDescription.trim()
              }
            >
              {savingFollowup ? "Scheduling..." : "Schedule Follow-up"}
            </button>
          </form>

          {followupsError && (
            <p className="lead-followups-error" role="alert">
              {followupsError}
            </p>
          )}

          <div className="lead-followups-list">
            {loadingFollowups ? (
              <p className="lead-followups-message">
                Loading follow-ups...
              </p>
            ) : followups.length === 0 ? (
              <p className="lead-followups-message">
                No follow-ups scheduled yet.
              </p>
            ) : (
              followups.map((followup) => (
                <article
                  className="lead-followup-item"
                  key={followup.id}
                >
                  <div className="lead-followup-content">
                    <p>{followup.description}</p>

                    <span>
                      {followup.followup_date
                        ? new Date(
                          followup.followup_date
                        ).toLocaleString()
                        : "Date unavailable"}
                    </span>

                    <span
                      className={`lead-followup-status ${followup.status}`}
                    >
                      {followup.status}
                    </span>
                  </div>

                  <div className="lead-followup-actions">
                    <button
                      type="button"
                      className="lead-followup-status-button"
                      onClick={() =>
                        handleUpdateFollowup(
                          followup.id,
                          followup.status === "pending"
                            ? "completed"
                            : "pending"
                        )
                      }
                      disabled={
                        updatingFollowupId === followup.id ||
                        deletingFollowupId === followup.id
                      }
                    >
                      {updatingFollowupId === followup.id
                        ? "..."
                        : followup.status === "pending"
                          ? "Complete"
                          : "Reopen"}
                    </button>

                    <button
                      type="button"
                      className="lead-followup-delete"
                      onClick={() =>
                        handleDeleteFollowup(followup.id)
                      }
                      disabled={
                        deletingFollowupId === followup.id ||
                        updatingFollowupId === followup.id
                      }
                      aria-label={`Delete follow-up ${followup.id}`}
                    >
                      {deletingFollowupId === followup.id
                        ? "..."
                        : "Delete"}
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>

        <div className="lead-details-footer">
          <button onClick={onClose}>Close</button>
        </div>
      </section>
    </div>
  );
}

export default LeadDetails;
