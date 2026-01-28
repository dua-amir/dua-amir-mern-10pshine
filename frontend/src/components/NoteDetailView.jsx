import React from "react";
import NoteDetailPane from "./notes/NoteDetailPane";
import ProfileSidebar from "./notes/ProfileSidebar";
import NoteModal from "./notes/NoteModal";

const NoteDetailView = ({
  showProfile,
  activeNote,
  modalOpen,
  user,
  onClose,
  onEdit,
  onDelete,
  onSave,
  editNote,
}) => {
  return (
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
      {showProfile && <ProfileSidebar user={user} onClose={onClose} />}
      {activeNote && !showProfile && !modalOpen && (
        <NoteDetailPane
          note={activeNote}
          onEdit={() => onEdit(activeNote)}
          onDelete={() => onDelete(activeNote._id)}
          onClose={onClose}
        />
      )}
      {modalOpen && !showProfile && (
        <NoteModal
          open={modalOpen}
          onClose={onClose}
          onSave={onSave}
          note={editNote}
        />
      )}
    </div>
  );
};

export default NoteDetailView;
