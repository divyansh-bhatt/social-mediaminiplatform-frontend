import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { mediaAPI } from "../api";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import {
  RiImageAddLine,
  RiCloseLine,
  RiSendPlane2Line,
  RiLoader4Line,
  RiTimeLine,
  RiInformationLine,
} from "react-icons/ri";

export default function CreateStoryPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef();

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFile = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (selected.size > maxSize) {
      toast.error("File too large. Max 50MB.");
      return;
    }
    setFile(selected);
    const reader = new FileReader();
    reader.onload = (ev) =>
      setPreview({ url: ev.target.result, type: selected.type });
    reader.readAsDataURL(selected);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped) {
      const fakeEvent = { target: { files: [dropped] } };
      handleFile(fakeEvent);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error("Please select an image or video");
      return;
    }
    setLoading(true);
    try {
      await mediaAPI.createStory(file, caption);
      toast.success("Story posted! It will expire in 24 hours.");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to post story");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto animate-fade-in">
      <h1 className="font-display font-bold text-text-primary text-xl mb-1">
        Post a Story
      </h1>
      <p className="font-mono text-xs text-text-muted mb-5 flex items-center gap-1.5">
        <RiTimeLine className="w-3.5 h-3.5 text-brand" />
        Stories disappear after 24 hours
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Drop zone / preview */}
        {!preview ? (
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileRef.current.click()}
            className="cs-card border-dashed border-2 border-bg-border hover:border-brand/50
                       transition-colors cursor-pointer aspect-[9/16] max-h-[60vh]
                       flex flex-col items-center justify-center gap-3 rounded-cs-lg"
          >
            <div
              className="w-14 h-14 rounded-full bg-brand/10 border border-brand/20
                            flex items-center justify-center"
            >
              <RiImageAddLine className="w-6 h-6 text-brand" />
            </div>
            <div className="text-center">
              <p className="font-display font-semibold text-text-secondary text-sm">
                Drop a photo or video here
              </p>
              <p className="font-mono text-xs text-text-muted mt-1">
                or click to browse · JPEG, PNG, MP4 · max 50MB
              </p>
            </div>
          </div>
        ) : (
          <div className="relative rounded-cs-lg overflow-hidden aspect-[9/16] max-h-[60vh] bg-bg-elevated">
            {preview.type.startsWith("video/") ? (
              <video
                src={preview.url}
                className="w-full h-full object-cover"
                muted
                controls
              />
            ) : (
              <img
                src={preview.url}
                alt=""
                className="w-full h-full object-cover"
              />
            )}

            {/* Remove button */}
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setPreview(null);
              }}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-bg-base/80
                         flex items-center justify-center text-text-primary
                         hover:bg-danger/80 transition-colors"
            >
              <RiCloseLine className="w-4 h-4" />
            </button>

            {/* Change file */}
            <button
              type="button"
              onClick={() => fileRef.current.click()}
              className="absolute bottom-3 right-3 bg-bg-base/80 text-text-secondary
                         text-xs font-mono px-3 py-1.5 rounded-cs hover:bg-bg-base transition-colors"
            >
              Change
            </button>
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/*,video/*"
          className="hidden"
          onChange={handleFile}
        />

        {/* Caption */}
        <div className="cs-card p-4">
          <label className="block text-xs font-mono text-text-muted mb-2">
            Caption <span className="text-text-muted/60">(optional)</span>
          </label>
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Add a caption..."
            maxLength={200}
            className="cs-input text-sm"
          />
          <p className="text-[10px] font-mono text-text-muted text-right mt-1">
            {caption.length}/200
          </p>
        </div>

        {/* Info */}
        <div className="flex items-start gap-2 text-xs font-mono text-text-muted px-1">
          <RiInformationLine className="w-3.5 h-3.5 mt-0.5 shrink-0 text-brand" />
          Stories are visible to your followers for 24 hours, then automatically
          removed.
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="cs-btn-ghost"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || !file}
            className="cs-btn-primary flex items-center gap-2 px-6 py-2"
          >
            {loading ? (
              <>
                <RiLoader4Line className="w-4 h-4 animate-spin" /> Posting...
              </>
            ) : (
              <>
                <RiSendPlane2Line className="w-4 h-4" /> Post Story
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
