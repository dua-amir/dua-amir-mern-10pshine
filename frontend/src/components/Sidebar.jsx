import React, { useEffect, useState } from "react";
import { LayoutDashboard, Folder, Star, Trash2 } from "lucide-react";
import folderService from "../services/folderService";

const FOLDER_ICONS = [
  "Book",
  "Briefcase",
  "Camera",
  "Code",
  "Heart",
  "Music",
  "Pen",
  "Star",
];

const Sidebar = ({
  activeFolder,
  setActiveFolder,
  onAllNotes,
  onFavorites,
  onTrash,
  logoSrc,
  showNewFolder,
  setShowNewFolder,
  activeSection,
  onDashboard, // <-- new prop
}) => {
  const [folders, setFolders] = useState([]);
  const [newFolder, setNewFolder] = useState({
    name: "",
    color: "#a5b4fc",
    icon: FOLDER_ICONS[0],
  });

  useEffect(() => {
    const fetchFolders = async () => {
      try {
        const res = await folderService.getFolders();
        setFolders(res.data);
      } catch {
        setFolders([]);
      }
    };
    fetchFolders();
  }, []);

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    try {
      const res = await folderService.createFolder(newFolder);
      setFolders((prev) => [...prev, res.data]);
      setShowNewFolder(false);
      setNewFolder({ name: "", color: "#a5b4fc", icon: FOLDER_ICONS[0] });
    } catch {
      // handle error
    }
  };

  return (
    <aside className="w-60 bg-[#f8fafc] flex flex-col py-8 px-4">
      {/* Large Logo */}
      <div className="flex flex-col items-center mb-10">
        <img
          src={logoSrc}
          alt="Notely Logo"
          className="h-12 w-auto mb-2"
          style={{
            objectFit: "contain",
          }}
        />
      </div>
      <nav className="flex flex-col gap-2">
        <button
          className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition ${
            activeSection === "dashboard" ? "bg-gray-100" : ""
          }`}
          onClick={() => {
            setActiveFolder(null);
            if (onDashboard) onDashboard();
          }}
        >
          <LayoutDashboard size={20} /> Dashboard
        </button>
        <button
          className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition ${
            activeSection === "all" ? "bg-gray-100" : ""
          }`}
          onClick={() => {
            setActiveFolder(null);
            onAllNotes();
          }}
        >
          <Folder size={20} /> All Notes
        </button>
        <button
          className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition ${
            activeSection === "favorites" ? "bg-gray-100" : ""
          }`}
          onClick={() => {
            setActiveFolder(null);
            onFavorites();
          }}
        >
          <Star size={20} className="text-yellow-500" /> Favorites
        </button>
        <button
          className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition ${
            activeSection === "trash" ? "bg-gray-100" : ""
          }`}
          onClick={onTrash}
        >
          <Trash2 size={20} className="text-red-500" /> Trash
        </button>
      </nav>
      <div className="mt-8 mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Folders
        </span>
      </div>
      <div className="flex flex-col gap-1 flex-1 overflow-y-auto">
        {folders.map((folder) => {
          const Icon = require("lucide-react")[folder.icon] || Folder;
          return (
            <button
              key={folder._id}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition ${
                activeSection === "folder" &&
                activeFolder &&
                activeFolder._id === folder._id
                  ? "bg-blue-50"
                  : ""
              }`}
              onClick={() => setActiveFolder(folder)}
            >
              <span
                className="inline-flex items-center justify-center rounded-full"
                style={{
                  background: folder.color,
                  width: 28,
                  height: 28,
                }}
              >
                <Icon size={18} className="text-white" />
              </span>
              <span className="ml-1">{folder.name}</span>
            </button>
          );
        })}
      </div>
      {/* New Folder Modal */}
      {showNewFolder && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <form
            className="bg-white rounded-lg shadow-lg p-6 w-80 flex flex-col gap-4"
            onSubmit={handleCreateFolder}
          >
            <h2 className="text-lg font-bold mb-2">New Folder</h2>
            <input
              className="border rounded px-2 py-1"
              placeholder="Folder name"
              value={newFolder.name}
              onChange={(e) =>
                setNewFolder((f) => ({ ...f, name: e.target.value }))
              }
              required
            />
            <div className="flex gap-2">
              {FOLDER_ICONS.map((icon) => {
                const Icon = require("lucide-react")[icon];
                return (
                  <button
                    type="button"
                    key={icon}
                    className={`p-1 rounded ${
                      newFolder.icon === icon
                        ? "bg-blue-100 border border-blue-400"
                        : "hover:bg-gray-100"
                    }`}
                    onClick={() => setNewFolder((f) => ({ ...f, icon }))}
                  >
                    <Icon size={20} />
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              {[
                "#fca5a5",
                "#fdba74",
                "#fcd34d",
                "#6ee7b7",
                "#a5b4fc",
                "#f9a8d4",
                "#c4b5fd",
                "#f87171",
              ].map((color) => (
                <button
                  type="button"
                  key={color}
                  className={`w-6 h-6 rounded-full border-2 ${
                    newFolder.color === color
                      ? "border-blue-500"
                      : "border-white"
                  }`}
                  style={{ background: color }}
                  onClick={() => setNewFolder((f) => ({ ...f, color }))}
                />
              ))}
            </div>
            <div className="flex gap-2 mt-2">
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white rounded px-3 py-1 hover:bg-blue-700"
              >
                Create
              </button>
              <button
                type="button"
                className="flex-1 bg-gray-200 rounded px-3 py-1"
                onClick={() => setShowNewFolder(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
