import React from "react";
import { Edit, Trash2, Star, StarOff, Pin, PinOff } from "lucide-react";

const stripHtml = (html) => {
  const div = document.createElement("div");
  div.innerHTML = html;
  return div.textContent || div.innerText || "";
};

const NoteCard = ({
  note,
  active,
  onClick,
  onEdit,
  onDelete,
  onPin,
  onFavorite,
}) => {
  return (
    <div
      className={`bg-white shadow rounded p-4 flex flex-col h-full relative group cursor-pointer border-2 ${
        active ? "border-blue-500" : "border-transparent"
      }`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-1">
        <h2 className="font-semibold text-lg truncate">{note.title}</h2>
        <div className="flex gap-1">
          <button
            className="p-1 rounded hover:bg-blue-100"
            onClick={(e) => {
              e.stopPropagation();
              onPin();
            }}
            title={note.pinned ? "Unpin" : "Pin"}
          >
            {note.pinned ? (
              <Pin size={18} className="text-blue-600 fill-blue-600" />
            ) : (
              <PinOff size={18} className="text-gray-400" />
            )}
          </button>
          <button
            className="p-1 rounded hover:bg-yellow-100"
            onClick={(e) => {
              e.stopPropagation();
              onFavorite();
            }}
            title={note.favorite ? "Unfavorite" : "Favorite"}
          >
            {note.favorite ? (
              <Star size={18} className="text-yellow-500 fill-yellow-500" />
            ) : (
              <StarOff size={18} className="text-gray-400" />
            )}
          </button>
        </div>
      </div>
      <div className="text-gray-600 text-sm mb-2 line-clamp-3">
        {stripHtml(note.content).slice(0, 100)}
        {stripHtml(note.content).length > 100 && "..."}
      </div>
      <div className="text-xs text-gray-400 mt-auto">
        {new Date(note.createdAt).toLocaleDateString()}
      </div>
      <div className="absolute bottom-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition">
        <button
          className="p-1 rounded hover:bg-blue-100"
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
          title="Edit"
        >
          <Edit size={18} className="text-blue-600" />
        </button>
        <button
          className="p-1 rounded hover:bg-red-100"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          title="Delete"
        >
          <Trash2 size={18} className="text-red-600" />
        </button>
      </div>
    </div>
  );
};

export default NoteCard;
