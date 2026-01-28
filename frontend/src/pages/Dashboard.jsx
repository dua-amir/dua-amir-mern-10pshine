import React, { useEffect, useState, useMemo, useRef } from "react";
import noteService from "../services/noteService";
import SearchBar from "../components/notes/SearchBar";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import Sidebar from "../components/Sidebar";
import NoteDetailView from "../components/NoteDetailView";
import folderService from "../services/folderService";
import {
  Folder,
  PlusCircle,
  Star,
  Pin,
  Edit2,
  Trash2,
  Menu,
  Clock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const NOTE_COLORS = [
  "#fde68a", // yellow
  "#fca5a5", // red
  "#a5b4fc", // blue
  "#6ee7b7", // green
  "#f9a8d4", // pink
  "#fdba74", // orange
  "#c4b5fd", // purple
];

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editNote, setEditNote] = useState(null);
  const [search, setSearch] = useState("");
  const [activeNote, setActiveNote] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [activeFolder, setActiveFolder] = useState(null);
  const [folders, setFolders] = useState([]);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [noteFilter, setNoteFilter] = useState("all"); // "all" | "favorites"
  const [activeSection, setActiveSection] = useState("dashboard"); // "dashboard" | "all" | "favorites" | "trash" | "folder"
  const menuRef = useRef();

  // Only one pane open at a time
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
    try {
      const res = await import("../services/noteService").then((m) =>
        m.default.getNotes(),
      );
      setNotes(res.data);
    } catch (err) {
      console.error("Fetch notes error:", err);
      toast.error("Failed to fetch notes");
    }
  };

  useEffect(() => {
    fetchNotes();
    const fetchFolders = async () => {
      try {
        const res = await folderService.getFolders();
        setFolders(res.data);
      } catch {
        setFolders([]);
      }
    };
    fetchFolders();
    // eslint-disable-next-line
  }, []);

  // Filtered & sorted notes (always newest first)
  const filteredNotes = useMemo(() => {
    let filtered = notes.filter(
      (note) =>
        note.title.toLowerCase().includes(search.toLowerCase()) ||
        note.content.toLowerCase().includes(search.toLowerCase()),
    );
    if (noteFilter === "favorites") {
      filtered = filtered.filter((n) => n.favorite);
    }
    // Show trashed notes if trash is active
    if (activeSection === "trash") {
      filtered = notes.filter((n) => n.trashed); // assumes note.trashed is set for trashed notes
    }
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return filtered;
  }, [notes, search, noteFilter, activeSection]);

  // Handlers for note CRUD
  const handleEdit = (note) => openNoteModal(note);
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
      closePane();
    } catch (err) {
      console.error("Save note error:", err);
      toast.error("Save failed");
    }
  };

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

  // Close menu on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  // Add this function for dashboard navigation
  const goToDashboard = () => {
    setActiveFolder(null);
    setNoteFilter("all");
    setActiveSection("dashboard");
  };

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar */}
      <Sidebar
        activeFolder={activeFolder}
        setActiveFolder={(folder) => {
          setActiveFolder(folder);
          setActiveSection("folder");
        }}
        onAllNotes={() => {
          setActiveFolder(null);
          setNoteFilter("all");
          setActiveSection("all");
        }}
        onFavorites={() => {
          setActiveFolder(null);
          setNoteFilter("favorites");
          setActiveSection("favorites");
        }}
        onTrash={() => {
          setActiveFolder(null);
          setActiveSection("trash");
        }}
        logoSrc="/assets/logo.png"
        showNewFolder={showNewFolder}
        setShowNewFolder={setShowNewFolder}
        className="bg-[#f8fafc]"
        activeSection={activeSection}
        // Add this prop for dashboard navigation
        onDashboard={goToDashboard}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col bg-white">
        {/* Header */}
        <div className="flex items-center justify-between px-10 py-6 bg-white shadow-sm rounded-b-xl">
          <h1 className="text-3xl font-bold tracking-tight">MY NOTES</h1>
          <div className="flex-1 flex justify-center">
            <div className="w-full max-w-md">
              <SearchBar value={search} onChange={setSearch} />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => setShowProfile(true)}
            >
              <span className="font-medium text-gray-700 whitespace-nowrap">
                {user?.name || "User"}
              </span>
              <img
                src={user?.avatar || "/assets/default-avatar.webp"}
                alt="Profile"
                className="w-9 h-9 rounded-full object-cover"
              />
            </span>
            <div className="relative" ref={menuRef}>
              <button
                className="p-2 rounded-full hover:bg-gray-100"
                onClick={() => setMenuOpen((v) => !v)}
              >
                <Menu size={22} />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-36 bg-white border rounded shadow-lg z-50">
                  <button
                    className="w-full text-left px-4 py-2 hover:bg-gray-100"
                    onClick={() => {
                      setShowProfile(true);
                      setMenuOpen(false);
                    }}
                  >
                    Profile
                  </button>
                  <button
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 text-red-500"
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                      navigate("/login");
                    }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        {/* Gray line under heading */}
        <div className="border-b border-gray-200 w-full" />

        {/* Recent Folders: Only show on dashboard, not on all notes */}
        {!activeFolder && activeSection === "dashboard" && (
          <div className="px-10 pt-8">
            <h2 className="text-lg font-semibold mb-3 text-gray-700">
              Recent Folders
            </h2>
            <div className="flex gap-6 overflow-x-auto pb-2">
              {folders.slice(0, 4).map((folder, idx) => {
                const Icon = require("lucide-react")[folder.icon] || Folder;
                return (
                  <div
                    key={folder._id}
                    className="min-w-[160px] h-28 rounded-xl shadow-sm flex flex-col items-center justify-center"
                    style={{ background: folder.color, opacity: 0.95 }}
                  >
                    <Icon size={32} className="mb-2 text-white" />
                    <span className="font-semibold text-white">
                      {folder.name}
                    </span>
                  </div>
                );
              })}
              <button
                className="min-w-[160px] h-28 rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 hover:bg-gray-100 transition"
                onClick={() => setShowNewFolder(true)}
              >
                <PlusCircle size={32} />
                <span className="mt-2 font-medium">New folder</span>
              </button>
            </div>
          </div>
        )}

        {/* My Notes / Favorites / Trash / Folder Notes */}
        <div className="px-10 pt-8">
          <h2 className="text-lg font-semibold mb-3 text-gray-700">
            {activeSection === "trash"
              ? "Trash"
              : noteFilter === "favorites"
                ? "My Favorite Notes"
                : "My Notes"}
          </h2>
          <div className="border-b border-gray-200 mb-6" />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {filteredNotes.length === 0 && activeSection === "trash" ? (
              <div className="col-span-full flex flex-col items-center py-16">
                <Trash2 size={48} className="text-red-300 mb-4" />
                <div className="text-gray-400 text-lg">No notes in trash.</div>
              </div>
            ) : filteredNotes.length === 0 && noteFilter === "favorites" ? (
              <div className="col-span-full flex flex-col items-center py-16">
                <Star size={48} className="text-yellow-300 mb-4" />
                <div className="text-gray-400 text-lg">
                  No notes in favorites.
                </div>
              </div>
            ) : filteredNotes.length === 0 ? (
              <div className="col-span-full flex flex-col items-center py-16">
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
              filteredNotes.map((note, idx) => {
                // Format date and time
                const dateObj = new Date(note.createdAt);
                const dateStr = dateObj.toLocaleDateString();
                const timeStr = dateObj.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                });
                const dayStr = dateObj.toLocaleDateString(undefined, {
                  weekday: "long",
                });

                return (
                  <div
                    key={note._id}
                    className="rounded-xl shadow-sm p-5 relative group flex flex-col"
                    style={{
                      background: `${NOTE_COLORS[idx % NOTE_COLORS.length]}22`,
                      borderLeft: `8px solid ${NOTE_COLORS[idx % NOTE_COLORS.length]}`,
                      minHeight: 180,
                      cursor: "pointer",
                    }}
                    onClick={() => openNoteDetail(note)}
                  >
                    {/* Date */}
                    <div className="text-xs text-gray-500 mb-1">{dateStr}</div>
                    {/* Title */}
                    <div className="font-bold text-gray-700 text-lg">
                      {note.title}
                    </div>
                    {/* Line below title */}
                    <div className="border-b border-gray-300 my-2" />
                    {/* Content */}
                    <div
                      className="text-gray-600 text-sm flex-1"
                      dangerouslySetInnerHTML={{ __html: note.content }}
                    />
                    {/* Time and day at the bottom right */}
                    <div className="flex items-center gap-1 text-xs text-gray-500 mt-4 self-end">
                      <Clock size={16} className="mr-1" />
                      <span>
                        {timeStr}, {dayStr}
                      </span>
                    </div>
                    {/* Action buttons (show on hover or always) */}
                    <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition">
                      <button
                        title={note.pinned ? "Unpin" : "Pin"}
                        className="p-1 rounded hover:bg-gray-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePin(note._id, !note.pinned);
                        }}
                      >
                        <Pin
                          size={18}
                          className={
                            note.pinned ? "text-yellow-400" : "text-gray-400"
                          }
                        />
                      </button>
                      <button
                        title={note.favorite ? "Unfavorite" : "Favorite"}
                        className="p-1 rounded hover:bg-gray-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleFavorite(note._id, !note.favorite);
                        }}
                      >
                        <Star
                          size={18}
                          className={
                            note.favorite ? "text-pink-400" : "text-gray-400"
                          }
                        />
                      </button>
                      <button
                        title="Edit"
                        className="p-1 rounded hover:bg-gray-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(note);
                        }}
                      >
                        <Edit2 size={18} className="text-blue-400" />
                      </button>
                      <button
                        title="Delete"
                        className="p-1 rounded hover:bg-gray-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(note._id);
                        }}
                      >
                        <Trash2 size={18} className="text-red-400" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
            {/* Add Note button only for "all" notes, not for favorites or trash */}
            {noteFilter === "all" &&
              activeSection !== "trash" &&
              filteredNotes.length > 0 && (
                <button
                  className="rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 hover:bg-gray-100 transition min-h-[120px]"
                  onClick={() => openNoteModal()}
                >
                  <PlusCircle size={32} />
                  <span className="mt-2 font-medium">Add Note</span>
                </button>
              )}
          </div>
        </div>
      </main>

      {/* Right Pane */}
      {(showProfile || activeNote || modalOpen) && (
        <NoteDetailView
          showProfile={showProfile}
          activeNote={activeNote}
          modalOpen={modalOpen}
          user={user}
          onClose={closePane}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onSave={handleSave}
          editNote={editNote}
        />
      )}
    </div>
  );
};

export default Dashboard;
