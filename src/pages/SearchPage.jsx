// SearchPage.jsx
import React, { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { searchAPI, authAPI, postAPI } from "../api";
import PostCard from "../components/post/PostCard";
import {
  RiSearchLine,
  RiUserLine,
  RiArticleLine,
  RiHashtag,
} from "react-icons/ri";

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const [tab, setTab] = useState("posts");
  const [postIds, setPostIds] = useState([]);
  const [posts, setPosts] = useState([]);
  const [userIds, setUserIds] = useState([]);
  const [users, setUsers] = useState([]);
  const [hashtags, setHashtags] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!q) return;
    setLoading(true);

    Promise.all([searchAPI.posts(q), searchAPI.users(q), searchAPI.hashtags(q)])
      .then(async ([pRes, uRes, hRes]) => {
        setPostIds(pRes.data || []);
        setUserIds(uRes.data || []);
        setHashtags(hRes.data || []);

        const fullPosts = await Promise.all(
          (pRes.data || []).slice(0, 20).map((id) =>
            postAPI
              .getById(id)
              .then((r) => r.data)
              .catch(() => null),
          ),
        );
        setPosts(fullPosts.filter(Boolean));

        const fullUsers = await Promise.all(
          (uRes.data || []).slice(0, 10).map((id) =>
            authAPI
              .getProfileById(id)
              .then((r) => r.data)
              .catch(() => null),
          ),
        );
        setUsers(fullUsers.filter(Boolean));
      })
      .finally(() => setLoading(false));
  }, [q]);
  const tabs = [
    {
      id: "posts",
      label: "Posts",
      icon: <RiArticleLine />,
      count: postIds.length,
    },
    {
      id: "users",
      label: "Users",
      icon: <RiUserLine />,
      count: userIds.length,
    },
    {
      id: "hashtags",
      label: "Hashtags",
      icon: <RiHashtag />,
      count: hashtags.length,
    },
  ];

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <div className="flex items-center gap-2 text-text-muted text-sm font-mono mb-1">
          <RiSearchLine className="w-4 h-4" />
          {q ? `Results for "${q}"` : "Search ConnectSphere"}
        </div>
        {q && !loading && (
          <p className="text-xs font-mono text-text-muted">
            {postIds.length} posts · {userIds.length} users · {hashtags.length}{" "}
            hashtags
          </p>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-bg-border">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono border-b-2 transition-all
              ${tab === t.id ? "border-brand text-brand" : "border-transparent text-text-muted hover:text-text-secondary"}`}
          >
            {t.icon} {t.label}
            {t.count > 0 && (
              <span className="bg-bg-elevated px-1.5 py-0.5 rounded-cs">
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading && (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="cs-card p-3 animate-pulse h-20" />
          ))}
        </div>
      )}

      {!loading &&
        tab === "posts" &&
        (posts.length === 0 ? (
          <Empty text="No posts found" />
        ) : (
          <div className="space-y-3">
            {posts.map((p) => (
              <PostCard key={p.postId} post={p} compact />
            ))}
          </div>
        ))}

      {!loading &&
        tab === "users" &&
        (users.length === 0 ? (
          <Empty text="No users found" />
        ) : (
          <div className="space-y-2">
            {users.map((u) => (
              <Link
                key={u.userId}
                to={`/profile/${u.userId}`}
                className="cs-card flex items-center gap-3 p-3 hover:border-brand/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-brand/20 border border-brand/30 flex items-center justify-center shrink-0">
                  {u.profilePicUrl ? (
                    <img
                      src={u.profilePicUrl}
                      alt=""
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-brand font-display font-bold">
                      {u.username?.[0]?.toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <div className="font-display font-semibold text-text-primary text-sm">
                    {u.fullName || u.username}
                  </div>
                  <div className="font-mono text-xs text-text-muted">
                    u/{u.username}
                  </div>
                  {u.bio && (
                    <div className="font-mono text-xs text-text-secondary mt-0.5 truncate max-w-xs">
                      {u.bio}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        ))}

      {!loading &&
        tab === "hashtags" &&
        (hashtags.length === 0 ? (
          <Empty text="No hashtags found" />
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {hashtags.map((h) => (
              <Link
                key={h.hashtagId}
                to={`/tag/${h.tag}`}
                className="cs-card p-3 hover:border-brand/30 transition-colors"
              >
                <div className="font-mono text-brand text-sm font-medium">
                  #{h.tag}
                </div>
                <div className="font-mono text-xs text-text-muted mt-1">
                  {h.postCount} posts
                </div>
              </Link>
            ))}
          </div>
        ))}
    </div>
  );
}

function Empty({ text }) {
  return (
    <div className="cs-card p-10 text-center">
      <p className="font-mono text-text-muted text-sm">{text}</p>
    </div>
  );
}

export default SearchPage;
