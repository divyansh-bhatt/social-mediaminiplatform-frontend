import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { notifAPI } from "../api";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { formatDistanceToNow } from "date-fns";
import {
  RiBellLine,
  RiCheckDoubleLine,
  RiDeleteBinLine,
  RiHeartLine,
  RiChat3Line,
  RiUserFollowLine,
  RiAtLine,
  RiReplyLine,
} from "react-icons/ri";

const TYPE_META = {
  LIKE: {
    icon: <RiHeartLine className="text-upvote" />,
    label: "liked your post",
  },
  COMMENT: {
    icon: <RiChat3Line className="text-brand" />,
    label: "commented on your post",
  },
  REPLY: {
    icon: <RiReplyLine className="text-blue-400" />,
    label: "replied to your comment",
  },
  FOLLOW: {
    icon: <RiUserFollowLine className="text-success" />,
    label: "started following you",
  },
  MENTION: {
    icon: <RiAtLine className="text-warning" />,
    label: "mentioned you",
  },
  SYSTEM: { icon: <RiBellLine className="text-text-muted" />, label: "" },
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    notifAPI
      .getAll(user.userId)
      .then((r) => setNotifs(Array.isArray(r.data) ? r.data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  const markAllRead = async () => {
    try {
      await notifAPI.markAllRead(user.userId);
      setNotifs((ns) => ns.map((n) => ({ ...n, read: true })));
      toast.success("All marked as read");
    } catch {
      toast.error("Failed");
    }
  };

  const deleteNotif = async (id) => {
    try {
      await notifAPI.delete(id);
      setNotifs((ns) => ns.filter((n) => n.notificationId !== id));
    } catch {
      toast.error("Failed");
    }
  };

  const markRead = async (n) => {
    if (n.read) return;
    try {
      await notifAPI.markRead(n.notificationId);
      setNotifs((ns) =>
        ns.map((x) =>
          x.notificationId === n.notificationId ? { ...x, read: true } : x,
        ),
      );
    } catch {}
  };

  const unreadCount = notifs.filter((n) => !n.read).length;

  return (
    <div className="space-y-3 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-text-primary text-lg flex items-center gap-2">
            <RiBellLine className="text-brand" /> Notifications
            {unreadCount > 0 && (
              <span className="bg-brand text-white text-xs font-mono rounded-full px-2 py-0.5">
                {unreadCount} new
              </span>
            )}
          </h1>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-1.5 text-xs font-mono text-text-muted hover:text-text-secondary transition-colors"
          >
            <RiCheckDoubleLine className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="cs-card p-3 animate-pulse h-16" />
          ))}
        </div>
      ) : notifs.length === 0 ? (
        <div className="cs-card p-12 text-center">
          <RiBellLine className="w-10 h-10 text-text-muted mx-auto mb-3" />
          <p className="font-mono text-text-muted text-sm">
            No notifications yet
          </p>
        </div>
      ) : (
        <div className="space-y-1">
          {notifs.map((n) => {
            const meta = TYPE_META[n.type] || TYPE_META.SYSTEM;
            return (
              <div
                key={n.notificationId}
                onClick={() => markRead(n)}
                className={`cs-card flex items-start gap-3 p-3 cursor-pointer transition-all
                      ${!n.read ? "border-brand/30 bg-brand/5" : "hover:border-bg-border/80"}`}
              >
                {/* Icon */}
                <div className="w-8 h-8 rounded-full bg-bg-elevated flex items-center justify-center shrink-0 text-base">
                  {meta.icon}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-body text-text-primary">
                    {n.message}
                  </p>
                  {n.deepLinkUrl && (
                    <Link
                      to={n.deepLinkUrl}
                      className="text-xs font-mono text-brand hover:underline mt-0.5 block truncate"
                    >
                      {n.deepLinkUrl}
                    </Link>
                  )}
                  <p className="text-[11px] font-mono text-text-muted mt-1">
                    {n.createdAt
                      ? formatDistanceToNow(new Date(n.createdAt), {
                          addSuffix: true,
                        })
                      : "just now"}
                  </p>
                </div>

                {/* Unread dot + delete */}
                <div className="flex items-center gap-2 shrink-0">
                  {!n.read && <div className="w-2 h-2 rounded-full bg-brand" />}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotif(n.notificationId);
                    }}
                    className="p-1 rounded text-text-muted hover:text-danger transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <RiDeleteBinLine className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
