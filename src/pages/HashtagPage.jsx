// HashtagPage.jsx
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { searchAPI, postAPI } from "../api";
import PostCard from "../components/post/PostCard";
import { RiHashtag, RiFireLine } from "react-icons/ri";

export function HashtagPage() {
  const { tag } = useParams();
  const [posts, setPosts] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([searchAPI.postsByTag(tag), searchAPI.hashtagCount(tag)])
      .then(async ([idsRes, countRes]) => {
        setCount(countRes.data || 0);
        const fullPosts = await Promise.all(
          (idsRes.data || []).slice(0, 30).map((id) =>
            postAPI
              .getById(id)
              .then((r) => r.data)
              .catch(() => null),
          ),
        );
        setPosts(fullPosts.filter(Boolean));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [tag]);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="cs-card p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand/10 border border-brand/20 rounded-cs-lg flex items-center justify-center">
            <RiHashtag className="w-5 h-5 text-brand" />
          </div>
          <div>
            <h1 className="font-display font-bold text-text-primary text-lg">
              #{tag}
            </h1>
            <p className="font-mono text-xs text-text-muted flex items-center gap-1">
              <RiFireLine className="w-3 h-3 text-brand" /> {count} posts
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="cs-card p-3 animate-pulse h-24" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="cs-card p-10 text-center">
          <p className="font-mono text-text-muted">No posts with #{tag} yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((p) => (
            <PostCard key={p.postId} post={p} compact />
          ))}
        </div>
      )}
    </div>
  );
}

export default HashtagPage;
