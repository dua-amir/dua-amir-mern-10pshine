import React, { useEffect, useState, useMemo } from "react";
import noteService from "../services/noteService";
import NoteCard from "../components/notes/NoteCard";
import NoteDetailPane from "../components/notes/NoteDetailPane";
import ProfileSidebar from "../components/notes/ProfileSidebar";
import NoteModal from "../components/notes/NoteModal";
import SearchBar from "../components/notes/SearchBar";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { Menu, User } from "lucide-react";

const Dashboard = () => {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editNote, setEditNote] = useState(null);
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");
  const [activeNote, setActiveNote] = useState(null);
  const [showProfile, setShowProfile] = useState(false);

  // Only one pane open at a time
  const openProfile = () => {
    setShowProfile(true);
    setActiveNote(null);
    setModalOpen(false);
  };
  const openNoteDetail = (note) => {
    setActiveNote(note);
    setShowProfile(false);
    setModalOpen(false);
  };
  const openNoteModal = (note = null) => {
    setEditNote(note);
    setModalOpen(true);
    setActiveNote(null);
    setShowProfile(false);
  };
  const closePane = () => {
    setShowProfile(false);
    setActiveNote(null);
    setModalOpen(false);
  };

  // Fetch notes
  const fetchNotes = async () => {
    setLoading(true);
    try {
      const res = await noteService.getNotes();
      setNotes(res.data);
    } catch (err) {
      console.error("Fetch notes error:", err);
      toast.error("Failed to fetch notes");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchNotes();
    // eslint-disable-next-line
  }, []);

  // Filtered & sorted notes
  const filteredNotes = useMemo(() => {
    let filtered = notes.filter(
      (note) =>
        note.title.toLowerCase().includes(search.toLowerCase()) ||
        note.content.toLowerCase().includes(search.toLowerCase()),
    );
    filtered.sort((a, b) =>
      sortOrder === "desc"
        ? new Date(b.createdAt) - new Date(a.createdAt)
        : new Date(a.createdAt) - new Date(b.createdAt),
    );
    return filtered;
  }, [notes, search, sortOrder]);

  // Pin/Unpin Note
  const handlePin = async (noteId, pin) => {
    try {
      const res = await noteService.pinNote(noteId, pin);
      setNotes((prev) => prev.map((n) => (n._id === noteId ? res.data : n)));
      toast.success(pin ? "Note pinned" : "Note unpinned");
    } catch (err) {
      toast.error("Failed to update pin");
    }
  };

  // Favorite/Unfavorite Note
  const handleFavorite = async (noteId, favorite) => {
    try {
      const res = await noteService.favoriteNote(noteId, favorite);
      setNotes((prev) => prev.map((n) => (n._id === noteId ? res.data : n)));
      toast.success(favorite ? "Marked as favorite" : "Removed from favorites");
    } catch (err) {
      toast.error("Failed to update favorite");
    }
  };

  // Handlers
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this note?")) return;
    try {
      await noteService.deleteNote(id);
      setNotes((prev) => prev.filter((n) => n._id !== id));
      if (activeNote && activeNote._id === id) setActiveNote(null);
      toast.success("Note deleted");
      closePane();
    } catch {
      toast.error("Delete failed");
    }
  };

  const handleEdit = (note) => {
    openNoteModal(note);
  };

  const handleModalClose = () => {
    setEditNote(null);
    setModalOpen(false);
  };

  const handleSave = async (data) => {
    try {
      if (editNote) {
        const res = await noteService.updateNote(editNote._id, data);
        setNotes((prev) =>
          prev.map((n) => (n._id === editNote._id ? res.data : n)),
        );
        setActiveNote(res.data);
        toast.success("Note updated");
      } else {
        const res = await noteService.createNote(data);
        setNotes((prev) => [res.data, ...prev]);
        setActiveNote(res.data);
        toast.success("Note created");
      }
      handleModalClose();
    } catch (err) {
      console.error("Save note error:", err);
      toast.error("Save failed");
    }
  };

  // Logging for 10P Shine
  useEffect(() => {
    if (activeNote) {
      if (window.pino) {
        window.pino.info(`Viewing note: ${activeNote.title}`);
      } else {
        console.log("Viewing note:", activeNote.title);
      }
    }
  }, [activeNote]);

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar (optional, can add navigation here) */}
      <aside className="w-56 bg-white border-r flex flex-col py-6 px-4">
        <div className="flex items-center gap-2 mb-8">
          <span className="font-bold text-lg tracking-wide text-blue-900">
            MINO
          </span>
        </div>
        <nav className="flex flex-col gap-1">
          <button className="flex items-center gap-2 px-3 py-2 rounded hover:bg-gray-100 font-medium text-gray-700">
            <Menu size={18} /> All notes
          </button>
          <button className="flex items-center gap-2 px-3 py-2 rounded hover:bg-gray-100 font-medium text-gray-700">
            <span className="text-yellow-500">★</span> Favorites
          </button>
          <button className="flex items-center gap-2 px-3 py-2 rounded hover:bg-gray-100 font-medium text-gray-700">
            <span className="text-red-500">🗑</span> Trash
          </button>
        </nav>
      </aside>

      {/* Notes List (Center) */}
      <main
        className="flex-1 flex flex-col"
        style={{
          width: showProfile || activeNote || modalOpen ? "80%" : "100%",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-4 border-b bg-white">
          <h1 className="text-2xl font-bold">My Notes</h1>
          <div className="flex items-center gap-4">
            <SearchBar value={search} onChange={setSearch} />
            <select
              className="border rounded px-2 py-1"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <option value="desc">Newest</option>
              <option value="asc">Oldest</option>
            </select>
            <button
              className="ml-4 flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              onClick={() => openNoteModal()}
            >
              + New Note
            </button>
            <button
              className="ml-2 flex items-center gap-2 px-3 py-2 bg-gray-100 rounded hover:bg-gray-200"
              onClick={openProfile}
            >
              <User size={20} />
              <span className="font-medium">{user?.name || "User"}</span>
            </button>
          </div>
        </div>
        {/* Notes Feed */}
        <div className="flex-1 overflow-y-auto p-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse bg-gray-200 h-32 rounded"
                />
              ))}
            </div>
          ) : filteredNotes.length === 0 ? (
            <div className="flex flex-col items-center mt-16">
              <img
                src="/empty-notes.svg"
                alt="No notes"
                className="w-40 mb-4"
              />
              <p className="text-gray-500 text-lg">
                No notes found. Create your first note!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {filteredNotes.map((note) => (
                <NoteCard
                  key={note._id}
                  note={note}
                  active={activeNote?._id === note._id}
                  onClick={() => openNoteDetail(note)}
                  onEdit={() => handleEdit(note)}
                  onDelete={() => handleDelete(note._id)}
                  onPin={() => handlePin(note._id, !note.pinned)}
                  onFavorite={() => handleFavorite(note._id, !note.favorite)}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Right Pane: Profile, Note Detail, or Note Modal */}
      {(showProfile || activeNote || modalOpen) && (
        <div
          className={`
            h-full bg-white border-l shadow-lg transition-all duration-300
            ${showProfile ? "w-1/5" : modalOpen ? "w-1/4" : activeNote ? "w-1/4" : "w-0"}
            flex flex-col
          `}
          style={{
            minWidth: 320,
            maxWidth: 480,
            zIndex: 30,
          }}
        >
          {showProfile && <ProfileSidebar user={user} onClose={closePane} />}
          {activeNote && !showProfile && !modalOpen && (
            <NoteDetailPane
              note={activeNote}
              onEdit={() => handleEdit(activeNote)}
              onDelete={() => handleDelete(activeNote._id)}
              onClose={closePane}
            />
          )}
          {modalOpen && !showProfile && (
            <NoteModal
              open={modalOpen}
              onClose={closePane}
              onSave={handleSave}
              note={editNote}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
