import React, { useState } from "react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { commentAPI, likeAPI } from "../../api";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import {
  RiArrowUpLine,
  RiReplyLine,
  RiDeleteBinLine,
  RiEditLine,
} from "react-icons/ri";

export default function CommentThread({
  comment,
  postId,
  depth = 0,
  onRefresh,
}) {
  const { user } = useAuth();
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const [likes, setLikes] = useState(comment.likesCount || 0);
  const [liked, setLiked] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isAuthor = user?.userId === comment.authorId;

  const handleLike = async () => {
    if (!user) {
      toast.error("Login required");
      return;
    }
    try {
      if (liked) {
        await likeAPI.unlike(comment.commentId, "COMMENT");
        setLikes((l) => Math.max(0, l - 1));
        setLiked(false);
      } else {
        await likeAPI.like(comment.commentId, "COMMENT");
        setLikes((l) => l + 1);
        setLiked(true);
      }
    } catch {}
  };

  const handleReply = async () => {
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      await commentAPI.add({
        postId,
        parentCommentId: comment.commentId,
        content: replyText,
      });
      setReplyText("");
      setShowReply(false);
      onRefresh?.();
      toast.success("Reply posted");
    } catch (e) {
      toast.error(e.response?.data?.error || "Failed to reply");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async () => {
    if (!editText.trim()) return;
    try {
      await commentAPI.update(comment.commentId, editText);
      setEditing(false);
      onRefresh?.();
      toast.success("Comment updated");
    } catch {
      toast.error("Update failed");
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this comment?")) return;
    try {
      await commentAPI.delete(comment.commentId);
      onRefresh?.();
      toast.success("Comment deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  const indentClass = depth > 0 ? "border-l-2 border-bg-border pl-3 ml-3" : "";

  return (
    <div className={`${indentClass} animate-fade-in`}>
      <div className="py-2">
        {/* Comment header */}
        <div className="flex items-center gap-2 mb-1">
          <Link
            to={`/profile/${comment.authorId}`}
            className="text-xs font-mono font-semibold text-brand hover:underline"
          >
            u/{comment.authorUsername || `user_${comment.authorId}`}
          </Link>
          <span className="text-text-muted text-[10px] font-mono">
            {comment.createdAt
              ? formatDistanceToNow(new Date(comment.createdAt), {
                  addSuffix: true,
                })
              : "just now"}
          </span>
        </div>

        {/* Comment content */}
        {editing ? (
          <div className="space-y-2">
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="cs-input text-sm resize-none h-20"
            />
            <div className="flex gap-2">
              <button
                onClick={handleEdit}
                className="cs-btn-primary text-xs py-1"
              >
                Save
              </button>
              <button
                onClick={() => setEditing(false)}
                className="cs-btn-ghost text-xs py-1"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-text-primary font-body leading-relaxed whitespace-pre-wrap">
            {comment.content}
          </p>
        )}

        {/* Comment actions */}
        <div className="flex items-center gap-1 mt-1.5 -ml-1">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1 px-2 py-1 rounded-cs text-xs font-mono transition-colors
              ${liked ? "text-upvote" : "text-text-muted hover:text-text-secondary hover:bg-bg-elevated"}`}
          >
            <RiArrowUpLine className="w-3.5 h-3.5" /> {likes}
          </button>

          {user && depth < 2 && (
            <button
              onClick={() => setShowReply((v) => !v)}
              className="flex items-center gap-1 px-2 py-1 rounded-cs text-xs font-mono text-text-muted hover:text-text-secondary hover:bg-bg-elevated transition-colors"
            >
              <RiReplyLine className="w-3.5 h-3.5" /> Reply
            </button>
          )}

          {isAuthor && !editing && (
            <>
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-1 px-2 py-1 rounded-cs text-xs font-mono text-text-muted hover:text-text-secondary hover:bg-bg-elevated transition-colors"
              >
                <RiEditLine className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                onClick={handleDelete}
                className="flex items-center gap-1 px-2 py-1 rounded-cs text-xs font-mono text-text-muted hover:text-danger transition-colors"
              >
                <RiDeleteBinLine className="w-3.5 h-3.5" /> Delete
              </button>
            </>
          )}
        </div>

        {/* Reply form */}
        {showReply && (
          <div className="mt-2 space-y-2 animate-slide-up">
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write a reply..."
              className="cs-input text-sm resize-none h-20"
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={handleReply}
                disabled={submitting || !replyText.trim()}
                className="cs-btn-primary text-xs py-1"
              >
                {submitting ? "Posting..." : "Post Reply"}
              </button>
              <button
                onClick={() => setShowReply(false)}
                className="cs-btn-ghost text-xs py-1"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Nested replies */}
      {comment.replies?.map((reply) => (
        <CommentThread
          key={reply.commentId}
          comment={reply}
          postId={postId}
          depth={depth + 1}
          onRefresh={onRefresh}
        />
      ))}
    </div>
  );
}
