import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { postAPI, mediaAPI } from "../api";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import {
  RiImageAddLine,
  RiCloseLine,
  RiGlobalLine,
  RiGroupLine,
  RiLockLine,
  RiSendPlane2Line,
  RiInformationLine,
  RiLoader4Line,
} from "react-icons/ri";

const VISIBILITY_OPTIONS = [
  {
    value: "PUBLIC",
    label: "Public",
    icon: <RiGlobalLine />,
    desc: "Anyone can see",
  },
  {
    value: "FOLLOWERS_ONLY",
    label: "Followers Only",
    icon: <RiGroupLine />,
    desc: "Only your followers",
  },
  {
    value: "PRIVATE",
    label: "Private",
    icon: <RiLockLine />,
    desc: "Only you",
  },
];

export default function CreatePostPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef();

  const [content, setContent] = useState("");
  const [visibility, setVisibility] = useState("PUBLIC");
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(""); // shows upload progress to user

  const handleFiles = (e) => {
    const selected = Array.from(e.target.files);
    if (selected.length + files.length > 4) {
      toast.error("Max 4 files");
      return;
    }
    setFiles((f) => [...f, ...selected]);
    selected.forEach((f) => {
      const reader = new FileReader();
      reader.onload = (ev) =>
        setPreviews((p) => [...p, { url: ev.target.result, type: f.type }]);
      reader.readAsDataURL(f);
    });
  };

  const removeFile = (i) => {
    setFiles((f) => f.filter((_, idx) => idx !== i));
    setPreviews((p) => p.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && files.length === 0) {
      toast.error("Add some content");
      return;
    }
    setLoading(true);

    try {
      let mediaUrls = [];

      if (files.length > 0) {
        // Step 1: Upload each file to media-service and collect the Cloudinary URLs
        setUploadStatus(
          `Uploading ${files.length} file${files.length > 1 ? "s" : ""}...`,
        );

        for (let i = 0; i < files.length; i++) {
          setUploadStatus(`Uploading file ${i + 1} of ${files.length}...`);
          const { data: media } = await mediaAPI.upload(files[i]);
          mediaUrls.push(media.url);
        }

        setUploadStatus("Creating post...");
      }

      // Step 2: Create the post with the returned Cloudinary URLs
      await postAPI.create({
        content,
        visibility,
        mediaUrls, // plain URL strings — no file bytes
        postType: mediaUrls.length > 0 ? "MEDIA" : "TEXT",
      });

      toast.success("Post created!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to create post");
    } finally {
      setLoading(false);
      setUploadStatus("");
    }
  };

  const charCount = content.length;
  const charLimit = 2000;

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <h1 className="font-display font-bold text-text-primary text-xl mb-4">
        Create Post
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Author info */}
        <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
          <div className="w-6 h-6 rounded-full bg-brand/20 border border-brand/30 flex items-center justify-center">
            <span className="text-brand font-bold text-[10px]">
              {user?.username?.[0]?.toUpperCase()}
            </span>
          </div>
          Posting as{" "}
          <span className="text-text-secondary">u/{user?.username}</span>
        </div>

        {/* Content textarea */}
        <div className="cs-card p-4 space-y-3">
          <div className="relative">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                "What's on your mind? Use #hashtags and @mentions..."
              }
              maxLength={charLimit}
              className="cs-input resize-none min-h-[140px] text-sm leading-relaxed"
              autoFocus
            />
            <span
              className={`absolute bottom-2 right-2 text-[10px] font-mono
              ${charCount > charLimit * 0.9 ? "text-warning" : "text-text-muted"}`}
            >
              {charCount}/{charLimit}
            </span>
          </div>

          {/* File previews */}
          {previews.length > 0 && (
            <div
              className={`grid gap-2 ${previews.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}
            >
              {previews.map((p, i) => (
                <div
                  key={i}
                  className="relative rounded-cs overflow-hidden bg-bg-elevated aspect-video group"
                >
                  {p.type.startsWith("video/") ? (
                    <video
                      src={p.url}
                      className="w-full h-full object-cover"
                      muted
                    />
                  ) : (
                    <img
                      src={p.url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => removeFile(i)}
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-bg-base/80 flex items-center justify-center
                               text-text-primary hover:bg-danger/80 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <RiCloseLine className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Toolbar */}
          <div className="flex items-center gap-2 border-t border-bg-border pt-3">
            <input
              ref={fileRef}
              type="file"
              multiple
              accept="image/*,video/*"
              className="hidden"
              onChange={handleFiles}
            />
            <button
              type="button"
              onClick={() => fileRef.current.click()}
              className="flex items-center gap-1.5 text-xs font-mono text-text-muted
                         hover:text-brand transition-colors px-2 py-1 rounded-cs hover:bg-bg-elevated"
            >
              <RiImageAddLine className="w-4 h-4" /> Add Media
              {files.length > 0 && (
                <span className="bg-brand/20 text-brand px-1.5 py-0.5 rounded-cs">
                  {files.length}
                </span>
              )}
            </button>
            <span className="text-[10px] font-mono text-text-muted ml-1">
              Files upload to Cloudinary via media-service
            </span>
          </div>
        </div>

        {/* Visibility selector */}
        <div className="cs-card p-4">
          <div className="text-xs font-mono text-text-muted mb-3">
            Post Visibility
          </div>
          <div className="grid grid-cols-3 gap-2">
            {VISIBILITY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setVisibility(opt.value)}
                className={`flex flex-col items-center gap-1 p-3 rounded-cs border transition-all text-xs font-mono
                  ${
                    visibility === opt.value
                      ? "border-brand bg-brand/10 text-brand"
                      : "border-bg-border text-text-muted hover:border-bg-border/80 hover:text-text-secondary"
                  }`}
              >
                <span className="text-base">{opt.icon}</span>
                <span className="font-semibold">{opt.label}</span>
                <span className="text-[10px] opacity-70">{opt.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Hashtag hint */}
        <div className="flex items-start gap-2 text-xs font-mono text-text-muted px-1">
          <RiInformationLine className="w-3.5 h-3.5 mt-0.5 shrink-0 text-brand" />
          Use #hashtags to get discovered. Use @username to mention someone.
        </div>

        {/* Upload progress */}
        {uploadStatus && (
          <div className="flex items-center gap-2 text-xs font-mono text-brand px-1">
            <RiLoader4Line className="w-4 h-4 animate-spin" />
            {uploadStatus}
          </div>
        )}

        {/* Submit */}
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
            disabled={loading || (!content.trim() && files.length === 0)}
            className="cs-btn-primary flex items-center gap-2 px-6 py-2"
          >
            {loading ? (
              <>
                <RiLoader4Line className="w-4 h-4 animate-spin" />{" "}
                {uploadStatus || "Posting..."}
              </>
            ) : (
              <>
                <RiSendPlane2Line className="w-4 h-4" /> Post
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
