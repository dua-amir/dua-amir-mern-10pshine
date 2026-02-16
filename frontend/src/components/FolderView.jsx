import React from "react";
import NoteCard from "./notes/NoteCard";
import { Folder } from "lucide-react";

const FolderView = ({ folder, notes, onNoteClick, onNewNote }) => {
  const Icon = require("lucide-react")[folder.icon] || Folder;
  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Icon size={32} style={{ color: folder.color }} />
        <h2 className="text-xl font-bold">{folder.name}</h2>
        <button
          className="ml-auto px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
          onClick={onNewNote}
        >
          + New Note
        </button>
      </div>
      {notes.length === 0 ? (
        <div className="text-gray-400 text-center py-12">
          No notes in this folder.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {notes.map((note) => (
            <NoteCard
              key={note._id}
              note={note}
              onClick={() => onNoteClick(note)}
              // ...other props as needed...
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FolderView;
