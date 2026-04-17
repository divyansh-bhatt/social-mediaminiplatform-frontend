import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { likeAPI } from "../../api";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import {
  RiArrowUpLine,
  RiArrowDownLine,
  RiChat3Line,
  RiShareLine,
  RiMoreLine,
  RiDeleteBinLine,
  RiEditLine,
  RiLockLine,
  RiGlobalLine,
  RiGroupLine,
  RiImageLine,
  RiHashtag,
} from "react-icons/ri";

const REACTIONS = ["LIKE", "LOVE", "HAHA", "WOW", "SAD", "ANGRY"];
const REACTION_EMOJI = {
  LIKE: "👍",
  LOVE: "❤️",
  HAHA: "😂",
  WOW: "😮",
  SAD: "😢",
  ANGRY: "😡",
};

export default function PostCard({ post, onDelete, compact = false }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [likes, setLikes] = useState(post.likesCount || 0);
  const [liked, setLiked] = useState(false);
  const [showReactions, setReactions] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const isAuthor = user?.userId === post.authorId;

  const handleLike = async (reactionType = "LIKE") => {
    if (!user) {
      toast.error("Login to react");
      navigate("/login");
      return;
    }
    setReactions(false);
    try {
      if (liked) {
        await likeAPI.unlike(post.postId, "POST");
        setLikes((l) => Math.max(0, l - 1));
        setLiked(false);
      } else {
        await likeAPI.like(post.postId, "POST", reactionType);
        setLikes((l) => l + 1);
        setLiked(true);
      }
    } catch (e) {
      toast.error(e.response?.data?.error || "Action failed");
    }
  };

  const visIcon = {
    PUBLIC: <RiGlobalLine className="w-3 h-3" />,
    FOLLOWERS_ONLY: <RiGroupLine className="w-3 h-3" />,
    PRIVATE: <RiLockLine className="w-3 h-3" />,
  }[post.visibility] || <RiGlobalLine className="w-3 h-3" />;

  const hashtags = post.content
    ? [...new Set(post.content.match(/#[\w]+/g) || [])]
    : [];

  const contentPreview =
    compact && post.content?.length > 300
      ? post.content.slice(0, 300) + "..."
      : post.content;

  return (
    <article className="cs-card flex gap-3 p-3 hover:border-bg-border/60 animate-slide-up">
      {/* Vote column */}
      <div className="flex flex-col items-center gap-1 pt-0.5 shrink-0">
        <button
          onClick={() => setReactions((v) => !v)}
          className={`vote-btn flex-col relative ${liked ? "active" : ""}`}
          onMouseLeave={() => setTimeout(() => setReactions(false), 300)}
        >
          <RiArrowUpLine className={`w-5 h-5 ${liked ? "text-upvote" : ""}`} />
          {/* Reaction picker */}
          {showReactions && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-bg-elevated border border-bg-border rounded-cs-lg p-2 flex gap-1.5 shadow-glow z-10 animate-fade-in">
              {REACTIONS.map((r) => (
                <button
                  key={r}
                  onClick={() => handleLike(r)}
                  className="text-lg hover:scale-125 transition-transform"
                  title={r}
                >
                  {REACTION_EMOJI[r]}
                </button>
              ))}
            </div>
          )}
        </button>

        <span
          className={`font-mono text-xs font-semibold ${liked ? "text-upvote" : "text-text-secondary"}`}
        >
          {likes}
        </span>

        <button className="vote-btn hover:text-downvote">
          <RiArrowDownLine className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Meta row */}
        <div className="flex items-center gap-2 flex-wrap mb-1.5">
          <Link
            to={`/profile/${post.authorId}`}
            className="font-mono text-xs text-text-secondary hover:text-text-primary transition-colors font-medium"
          >
            u/{post.authorUsername || `user_${post.authorId}`}
          </Link>
          <span className="text-text-muted text-[10px] font-mono">•</span>
          <span className="text-text-muted text-[10px] font-mono flex items-center gap-1">
            {visIcon}
            {post.createdAt
              ? formatDistanceToNow(new Date(post.createdAt), {
                  addSuffix: true,
                })
              : "just now"}
          </span>
          {post.postType === "MEDIA" && (
            <span className="text-[10px] font-mono text-text-muted flex items-center gap-0.5">
              <RiImageLine className="w-3 h-3" /> media
            </span>
          )}
        </div>

        {/* Post content */}
        {compact ? (
          <Link to={`/post/${post.postId}`}>
            <p className="text-sm text-text-primary font-body leading-relaxed hover:text-text-primary/90 transition-colors">
              {contentPreview}
            </p>
          </Link>
        ) : (
          <p className="text-sm text-text-primary font-body leading-relaxed whitespace-pre-wrap">
            {post.content}
          </p>
        )}

        {/* Media images */}
        {post.mediaUrls?.length > 0 && (
          <div
            className={`mt-2 grid gap-1 ${post.mediaUrls.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}
          >
            {post.mediaUrls.slice(0, 4).map((url, i) => (
              <div
                key={i}
                className="relative rounded-cs overflow-hidden bg-bg-elevated aspect-video"
              >
                <img src={url} alt="" className="w-full h-full object-cover" />
                {i === 3 && post.mediaUrls.length > 4 && (
                  <div className="absolute inset-0 bg-bg-base/70 flex items-center justify-center">
                    <span className="text-white font-display font-bold text-lg">
                      +{post.mediaUrls.length - 4}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Hashtags */}
        {hashtags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {hashtags.map((tag) => (
              <Link key={tag} to={`/tag/${tag.slice(1)}`} className="cs-tag">
                {tag}
              </Link>
            ))}
          </div>
        )}

        {/* Action bar */}
        <div className="flex items-center gap-1 mt-2 -ml-1">
          <Link
            to={`/post/${post.postId}`}
            className="flex items-center gap-1.5 text-text-muted hover:text-text-secondary hover:bg-bg-elevated px-2 py-1 rounded-cs transition-colors text-xs font-mono"
          >
            <RiChat3Line className="w-4 h-4" />
            {post.commentsCount || 0} comments
          </Link>

          <button
            className="flex items-center gap-1.5 text-text-muted hover:text-text-secondary hover:bg-bg-elevated px-2 py-1 rounded-cs transition-colors text-xs font-mono"
            onClick={() => {
              navigator.clipboard.writeText(
                window.location.origin + `/post/${post.postId}`,
              );
              toast.success("Link copied!");
            }}
          >
            <RiShareLine className="w-4 h-4" /> Share
          </button>

          {isAuthor && (
            <div className="relative ml-auto">
              <button
                onClick={() => setShowMenu((v) => !v)}
                className="p-1.5 rounded-cs text-text-muted hover:text-text-secondary hover:bg-bg-elevated transition-colors"
              >
                <RiMoreLine className="w-4 h-4" />
              </button>
              {showMenu && (
                <div className="absolute right-0 top-full mt-1 bg-bg-elevated border border-bg-border rounded-cs-lg py-1 shadow-glow z-10 w-36 animate-fade-in">
                  <Link
                    to={`/post/${post.postId}`}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-mono text-text-secondary hover:text-text-primary hover:bg-bg-card transition-colors"
                  >
                    <RiEditLine className="w-3.5 h-3.5" /> Edit
                  </Link>
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onDelete?.(post.postId);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-mono text-danger hover:bg-bg-card transition-colors"
                  >
                    <RiDeleteBinLine className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
