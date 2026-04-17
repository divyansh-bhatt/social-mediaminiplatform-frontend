import React, { useState } from "react";
import { authAPI } from "../../api";

export default function EditProfileModal({ user, onClose, onSave }) {
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      const { data } = await authAPI.updateProfile({
        fullName,
        bio,
      });
      onSave(data);
    } catch (e) {
      console.error(e);
      alert("Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-bg-card p-6 rounded-cs w-full max-w-md space-y-4">
        <h2 className="font-display text-lg font-bold">Edit Profile</h2>

        <input
          className="cs-input w-full"
          placeholder="Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />

        <textarea
          className="cs-input w-full"
          placeholder="Bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
        />

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="cs-btn-outline text-xs">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="cs-btn text-xs"
          >
            {loading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
