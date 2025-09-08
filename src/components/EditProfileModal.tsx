import React, { useEffect, useState } from "react";
import axios from "axios";
import { X, Loader2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

type UserProfile = {
  _id: string;
  username: string;
  bio?: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  initial: UserProfile | null;
  onUpdated: (user: UserProfile) => void;
};

const EditProfileModal: React.FC<Props> = ({
  open,
  onClose,
  initial,
  onUpdated,
}) => {
  const { backendURL } = useAuth();
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("vistagram_token")
      : null;

  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // hydrate form when opened / initial changes
  useEffect(() => {
    if (!open || !initial) return;
    setUsername(initial.username || "");
    setBio(initial.bio || "");
    setErr(null);
  }, [open, initial]);

  // close on ESC
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return setErr("Not authenticated.");
    setLoading(true);
    setErr(null);
    try {
      const payload: Record<string, any> = {
        username: username.trim(),
        bio: bio.trim(),
      };

      const { data } = await axios.put(`${backendURL}/api/users/me`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      onUpdated(data);
      onClose();
    } catch (e: any) {
      setErr(e?.response?.data?.message || "Update failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* backdrop */}
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      {/* dialog */}
      <div className="relative w-full max-w-md mx-4 rounded-2xl border border-white/10 bg-zinc-900 shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <h2 className="text-lg font-semibold text-white">Edit Profile</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-white/10"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
          {err && (
            <div className="text-sm text-red-300 bg-red-500/10 border border-red-500/40 px-3 py-2 rounded-lg">
              {err}
            </div>
          )}


          <div>
            <label className="block text-xs text-gray-400 mb-1">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/[0.06] border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="yourname"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/[0.06] border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              placeholder="Tell something about you..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 font-semibold hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              "Save changes"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;
