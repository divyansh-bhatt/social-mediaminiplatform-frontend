import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { authAPI, postAPI, followAPI } from "../api";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/post/PostCard";
import toast from "react-hot-toast";
import {
  RiUserFollowLine,
  RiUserUnfollowLine,
  RiEditLine,
  RiCalendarLine,
} from "react-icons/ri";
import { formatDistanceToNow } from "date-fns";

export default function ProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isMe = user?.userId === Number(id);

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [followerCount, setFC] = useState(0);
  const [followingCount, setFgC] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFL] = useState(false);

  useEffect(() => {
    const userId = Number(id);
    Promise.all([
      authAPI.getProfileById(userId),
      postAPI.getByUser(userId),
      followAPI.getFollowerCount(userId),
      followAPI.getFollowingCount(userId),
      user && !isMe
        ? followAPI.isFollowing(user.userId, userId)
        : Promise.resolve({ data: { isFollowing: false } }),
    ])
      .then(([prof, userPosts, fc, fgc, isF]) => {
        setProfile(prof.data);
        setPosts(Array.isArray(userPosts.data) ? userPosts.data : []);
        setFC(fc.data.followerCount ?? 0);
        setFgC(fgc.data.followingCount ?? 0);
        setIsFollowing(isF.data?.isFollowing ?? false);
      })
      .catch(() => {
        toast.error("Profile not found");
        navigate("/");
      })
      .finally(() => setLoading(false));
  }, [id, user]);

  const handleFollow = async () => {
    if (!user) {
      toast.error("Login required");
      navigate("/login");
      return;
    }
    setFL(true);
    try {
      if (isFollowing) {
        await followAPI.unfollow(Number(id));
        setIsFollowing(false);
        setFC((c) => Math.max(0, c - 1));
        toast.success("Unfollowed");
      } else {
        await followAPI.follow(Number(id));
        setIsFollowing(true);
        setFC((c) => c + 1);
        toast.success("Following!");
      }
    } catch (e) {
      toast.error(e.response?.data?.error || "Action failed");
    } finally {
      setFL(false);
    }
  };

  const handleDelete = async (postId) => {
    if (!confirm("Delete?")) return;
    try {
      await postAPI.delete(postId);
      setPosts((ps) => ps.filter((p) => p.postId !== postId));
      toast.success("Post deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  if (loading)
    return (
      <div className="cs-card p-6 animate-pulse space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-bg-elevated" />
          <div className="space-y-2 flex-1">
            <div className="h-5 bg-bg-elevated rounded w-1/3" />
            <div className="h-3 bg-bg-elevated rounded w-1/4" />
          </div>
        </div>
      </div>
    );

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Profile header */}
      <div className="cs-card overflow-hidden">
        {/* Banner */}
        <div className="h-20 bg-gradient-to-r from-brand/20 via-bg-elevated to-bg-elevated" />

        <div className="px-4 pb-4 -mt-8">
          <div className="flex items-end justify-between mb-3">
            {/* Avatar */}
            <div className="w-16 h-16 rounded-full border-4 border-bg-card bg-brand/20 overflow-hidden flex items-center justify-center">
              {profile?.profilePicUrl ? (
                <img
                  src={profile.profilePicUrl}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-brand font-display font-extrabold text-2xl">
                  {profile?.username?.[0]?.toUpperCase()}
                </span>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2 items-center">
              {isMe ? (
                <Link
                  to="/settings"
                  className="cs-btn-outline flex items-center gap-1.5 text-xs py-1.5"
                >
                  <RiEditLine className="w-3.5 h-3.5" /> Edit Profile
                </Link>
              ) : (
                <button
                  onClick={handleFollow}
                  disabled={followLoading}
                  className={`flex items-center gap-1.5 text-xs py-1.5 px-4 rounded-cs font-display font-semibold transition-all
                    ${
                      isFollowing
                        ? "border border-bg-border text-text-secondary hover:border-danger hover:text-danger"
                        : "bg-brand hover:bg-brand-hover text-white"
                    }`}
                >
                  {isFollowing ? (
                    <>
                      <RiUserUnfollowLine className="w-3.5 h-3.5" /> Unfollow
                    </>
                  ) : (
                    <>
                      <RiUserFollowLine className="w-3.5 h-3.5" /> Follow
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Username & bio */}
          <div className="space-y-1">
            <h1 className="font-display font-bold text-text-primary text-lg">
              {profile?.fullName || profile?.username}
            </h1>
            <p className="font-mono text-xs text-text-muted">
              u/{profile?.username}
            </p>
            {profile?.bio && (
              <p className="text-sm text-text-secondary font-body leading-relaxed mt-2">
                {profile.bio}
              </p>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center gap-5 mt-3">
            <Stat value={posts.length} label="Posts" />
            <Stat value={followerCount} label="Followers" />
            <Stat value={followingCount} label="Following" />
            {profile?.createdAt && (
              <div className="flex items-center gap-1 text-[11px] font-mono text-text-muted ml-auto">
                <RiCalendarLine className="w-3 h-3" />
                Joined{" "}
                {formatDistanceToNow(new Date(profile.createdAt), {
                  addSuffix: true,
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Posts */}
      <div>
        <div className="text-xs font-mono text-text-muted mb-3 px-1">
          {posts.length} post{posts.length !== 1 ? "s" : ""}
        </div>

        {posts.length === 0 ? (
          <div className="cs-card p-10 text-center">
            <div className="text-3xl mb-2">📝</div>
            <p className="font-mono text-text-muted text-sm">No posts yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map((post) => (
              <PostCard
                key={post.postId}
                post={post}
                onDelete={isMe ? handleDelete : undefined}
                compact
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ value, label }) {
  return (
    <div className="text-center">
      <div className="font-display font-bold text-text-primary text-base">
        {value}
      </div>
      <div className="text-[11px] font-mono text-text-muted">{label}</div>
    </div>
  );
}
