
import { useEffect, useState } from "react";
import "./LeadDetails.css";
import { apiRequest } from "../services/api";

function LeadDetails({ lead, onClose }) {
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState("");
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [deletingNoteId, setDeletingNoteId] = useState(null);
  const [notesError, setNotesError] = useState("");
  const leadId = lead?.id;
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

    loadNotes();

    return () => {
      cancelled = true;
    };
  }, [leadId]);

  if (!lead) return null;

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

  const handleDeleteNote = async (noteId) => {
    setDeletingNoteId(noteId);
    setNotesError("");

    try {
      await apiRequest(
        `/leads/${lead.id}/notes/${noteId}`,
        { method: "DELETE" }
      );

      setNotes((previousNotes) =>
        previousNotes.filter((note) => note.id !== noteId)
      );
    } catch (error) {
      setNotesError(error.message || "Failed to delete note.");
    } finally {
      setDeletingNoteId(null);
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

        <div className="lead-details-footer">
          <button onClick={onClose}>Close</button>
        </div>
      </section>
    </div>
  );
}

export default LeadDetails;
