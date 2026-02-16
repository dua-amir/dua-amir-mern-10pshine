import React from "react";
import { LayoutDashboard, Folder, Star } from "lucide-react";

const Sidebar = ({
  onAllNotes,
  onFavorites,
  logoSrc,
  activeSection,
  onDashboard,
}) => {
  return (
    <aside className="w-60 bg-[#f8fafc] flex flex-col py-8 px-4 justify-between">
      <div>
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
              if (onDashboard) onDashboard();
            }}
          >
            <LayoutDashboard size={20} /> Dashboard
          </button>
          <button
            className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition ${
              activeSection === "all" ? "bg-gray-100" : ""
            }`}
            onClick={onAllNotes}
          >
            <Folder size={20} /> All Notes
          </button>
          <button
            className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition ${
              activeSection === "favorites" ? "bg-gray-100" : ""
            }`}
            onClick={onFavorites}
          >
            <Star size={20} className="text-yellow-500" /> Favorites
          </button>
        </nav>
      </div>

      {/* Added GIF at the bottom */}
      <div className="flex flex-col items-center mt-4">
        <img
          src="/assets/gifty.gif"
          alt="Sidebar GIF"
          className="h-80 w-auto mb-2"
          style={{
            objectFit: "contain",
          }}
        />
        <p className="text-sm text-gray-500">Developed by Dua</p>
      </div>
    </aside>
  );
};

export default Sidebar;
