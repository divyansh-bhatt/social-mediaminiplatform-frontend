import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { postAPI } from "../api";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/post/PostCard";
import StoriesBar from "../components/stories/StoriesBar";
import toast from "react-hot-toast";
import {
  RiRefreshLine,
  RiFireLine,
  RiTimeLine,
  RiGlobalLine,
} from "react-icons/ri";

const TABS = [
  { id: "feed", label: "My Feed", icon: <RiFireLine /> },
  { id: "public", label: "All Posts", icon: <RiGlobalLine /> },
];

export default function FeedPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState(user ? "feed" : "public");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } =
        tab === "feed" && user
          ? await postAPI.getFeed()
          : await postAPI.getPublic();
      setPosts(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Failed to load posts");
    } finally {
      setLoading(false);
    }
  }, [tab, user]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (postId) => {
    if (!confirm("Delete this post?")) return;
    try {
      await postAPI.delete(postId);
      setPosts((ps) => ps.filter((p) => p.postId !== postId));
      toast.success("Post deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="space-y-3">
      {/* Stories */}
      <StoriesBar />

      {/* Tab bar + Create shortcut */}
      <div className="flex items-center gap-2">
        <div className="flex bg-bg-card border border-bg-border rounded-cs-lg p-0.5 gap-0.5">
          {TABS.map((t) =>
            !user && t.id === "feed" ? null : (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-cs text-xs font-mono font-medium transition-all
                  ${tab === t.id ? "bg-brand text-white" : "text-text-muted hover:text-text-secondary"}`}
              >
                {t.icon} {t.label}
              </button>
            ),
          )}
        </div>

        <button
          onClick={load}
          className="cs-btn-ghost p-2 ml-auto"
          title="Refresh"
        >
          <RiRefreshLine
            className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
          />
        </button>
      </div>

      {/* Create post prompt */}
      {user && (
        <Link
          to="/create"
          className="cs-card flex items-center gap-3 px-4 py-3 hover:border-brand/40 transition-colors group"
        >
          <div className="w-8 h-8 rounded-full bg-brand/20 border border-brand/30 flex items-center justify-center shrink-0">
            <span className="text-brand font-display font-bold text-xs">
              {user.username?.[0]?.toUpperCase()}
            </span>
          </div>
          <span className="text-sm font-mono text-text-muted group-hover:text-text-secondary transition-colors flex-1">
            What's on your mind?
          </span>
          <span className="cs-btn-primary text-xs py-1 shrink-0">Post</span>
        </Link>
      )}

      {/* Posts */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="cs-card p-3 animate-pulse">
              <div className="flex gap-3">
                <div className="w-8 flex flex-col gap-2 items-center">
                  <div className="w-5 h-5 bg-bg-elevated rounded" />
                  <div className="w-6 h-3 bg-bg-elevated rounded" />
                  <div className="w-5 h-5 bg-bg-elevated rounded" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-bg-elevated rounded w-1/3" />
                  <div className="h-4 bg-bg-elevated rounded w-full" />
                  <div className="h-4 bg-bg-elevated rounded w-3/4" />
                  <div className="h-3 bg-bg-elevated rounded w-1/4 mt-2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="cs-card p-12 text-center">
          <div className="text-4xl mb-3">📭</div>
          <p className="font-display font-semibold text-text-secondary mb-1">
            {tab === "feed" ? "Your feed is empty" : "No posts yet"}
          </p>
          <p className="text-xs font-mono text-text-muted mb-4">
            {tab === "feed"
              ? "Follow people to see their posts here"
              : "Be the first to post something!"}
          </p>
          {tab === "feed" && (
            <button
              onClick={() => setTab("public")}
              className="cs-btn-outline text-xs"
            >
              Browse all posts
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <PostCard
              key={post.postId}
              post={post}
              onDelete={handleDelete}
              compact
            />
          ))}
        </div>
      )}
    </div>
  );
}
