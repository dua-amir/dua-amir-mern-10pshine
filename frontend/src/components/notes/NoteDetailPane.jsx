import React from "react";
import { X, Edit, Trash2, Tag } from "lucide-react";

const NoteDetailPane = ({ note, onEdit, onDelete, onClose }) => {
  return (
    <div className="flex flex-col h-full p-8">
      <div className="flex items-center justify-between mb-6">
        <div className="text-2xl font-bold">{note.title}</div>
        <button
          className="p-2 rounded hover:bg-gray-100"
          onClick={onClose}
          title="Close"
        >
          <X size={22} />
        </button>
      </div>
      <div className="text-xs text-gray-400 mb-2">
        {new Date(note.createdAt).toLocaleString()}
      </div>
      <div
        className="prose prose-sm max-w-none mb-4"
        dangerouslySetInnerHTML={{ __html: note.content }}
      />
      {note.tags && note.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {note.tags.map((tag, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs"
            >
              <Tag size={14} /> {tag}
            </span>
          ))}
        </div>
      )}
      <div className="mt-auto flex gap-2">
        <button
          className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          onClick={onEdit}
        >
          <Edit size={16} /> Edit
        </button>
        <button
          className="flex items-center gap-1 px-4 py-2 bg-red-100 text-red-600 rounded hover:bg-red-200"
          onClick={onDelete}
        >
          <Trash2 size={16} /> Delete
        </button>
      </div>
    </div>
  );
};

export default NoteDetailPane;
