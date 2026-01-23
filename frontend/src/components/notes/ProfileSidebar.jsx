import React, { useState } from "react";
import { X, LogOut } from "lucide-react";
import authService from "../../services/authService";
import toast from "react-hot-toast";

const ProfileSidebar = ({ user, onClose }) => {
  const [showChange, setShowChange] = useState(false);
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPass !== confirmPass) {
      toast.error("New passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await authService.changePassword({
        oldPassword: oldPass,
        newPassword: newPass,
      });
      toast.success("Password changed");
      setShowChange(false);
      setOldPass("");
      setNewPass("");
      setConfirmPass("");
    } catch (err) {
      toast.error("Failed to change password");
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full p-8 w-full max-w-md">
      <div className="flex items-center justify-between mb-8">
        <div className="text-xl font-bold">Profile</div>
        <button className="p-2 rounded hover:bg-gray-100" onClick={onClose}>
          <X size={22} />
        </button>
      </div>
      <div className="flex flex-col items-center mb-8">
        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-3xl font-bold text-blue-700 mb-2">
          {user?.name?.[0]?.toUpperCase() || "U"}
        </div>
        <div className="font-semibold text-lg">{user?.name || "User"}</div>
        <div className="text-gray-500 text-sm">{user?.email || ""}</div>
      </div>
      <div>
        <button
          className="w-full text-left px-4 py-2 rounded bg-gray-100 hover:bg-gray-200 mb-2"
          onClick={() => setShowChange((v) => !v)}
        >
          Change Password
        </button>
        {showChange && (
          <form
            className="flex flex-col gap-2 mt-2"
            onSubmit={handleChangePassword}
          >
            <input
              type="password"
              className="border rounded px-3 py-2"
              placeholder="Old Password"
              value={oldPass}
              onChange={(e) => setOldPass(e.target.value)}
              required
            />
            <input
              type="password"
              className="border rounded px-3 py-2"
              placeholder="New Password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              required
            />
            <input
              type="password"
              className="border rounded px-3 py-2"
              placeholder="Confirm New Password"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              required
            />
            <button
              type="submit"
              className="bg-blue-600 text-white rounded px-4 py-2 mt-2 hover:bg-blue-700"
              disabled={loading}
            >
              {loading ? "Saving..." : "Update Password"}
            </button>
          </form>
        )}
      </div>
      <div className="mt-auto">
        <button
          className="flex items-center gap-2 px-4 py-2 w-full bg-red-100 text-red-600 rounded hover:bg-red-200"
          onClick={handleLogout}
        >
          <LogOut size={18} /> Logout
        </button>
      </div>
    </div>
  );
};

export default ProfileSidebar;
