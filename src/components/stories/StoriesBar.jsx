import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { mediaAPI } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { RiAddLine, RiDeleteBinLine, RiEyeLine } from "react-icons/ri";
import { formatDistanceToNow } from "date-fns";

const STORY_DURATION_MS = 10000; // 10 seconds per story

export default function StoriesBar() {
  const { user } = useAuth();

  // All stories visible to this user (feed = following) + own stories
  const [feedStories, setFeedStories] = useState([]);
  const [myStories, setMyStories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Viewer state
  const [queue, setQueue] = useState([]); // ordered list of stories to show
  const [queueIndex, setQueueIndex] = useState(0); // which story is showing
  const [progress, setProgress] = useState(0); // 0-100
  const [paused, setPaused] = useState(false);
  const [viewing, setViewing] = useState(false);

  const timerRef = useRef(null);
  const startedAt = useRef(null);
  const elapsed = useRef(0);

  // ── Load stories ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    Promise.all([
      mediaAPI.getStoriesFeed().catch(() => ({ data: [] })),
      mediaAPI.getStoriesByUser(user.userId).catch(() => ({ data: [] })),
    ])
      .then(([feedRes, myRes]) => {
        setFeedStories(Array.isArray(feedRes.data) ? feedRes.data : []);
        setMyStories(Array.isArray(myRes.data) ? myRes.data : []);
      })
      .finally(() => setLoading(false));
  }, [user]);

  // ── Open viewer ───────────────────────────────────────────────────────────
  const openViewer = useCallback(
    async (storiesArr, startIndex = 0) => {
      setQueue(storiesArr);
      setQueueIndex(startIndex);
      setProgress(0);
      elapsed.current = 0;
      setViewing(true);

      // Register view for first story
      const first = storiesArr[startIndex];
      if (first && first.authorId !== user?.userId) {
        try {
          await mediaAPI.viewStory(first.storyId);
        } catch {}
      }
    },
    [user],
  );

  // ── Timer logic ───────────────────────────────────────────────────────────
  const startTimer = useCallback(() => {
    clearInterval(timerRef.current);
    startedAt.current = Date.now() - elapsed.current;

    timerRef.current = setInterval(() => {
      const spent = Date.now() - startedAt.current;
      const pct = Math.min((spent / STORY_DURATION_MS) * 100, 100);
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(timerRef.current);
        elapsed.current = 0;
        goNext();
      }
    }, 50);
  }, []); // goNext added below via ref

  const goNextRef = useRef(null);

  const goNext = useCallback(() => {
    setQueueIndex((prev) => {
      const next = prev + 1;
      if (next >= queue.length) {
        closeViewer();
        return prev;
      }
      setProgress(0);
      elapsed.current = 0;
      // register view
      const story = queue[next];
      if (story && story.authorId !== user?.userId) {
        mediaAPI.viewStory(story.storyId).catch(() => {});
      }
      return next;
    });
  }, [queue, user]);

  goNextRef.current = goNext;

  const goPrev = useCallback(() => {
    setQueueIndex((prev) => {
      const p = Math.max(0, prev - 1);
      setProgress(0);
      elapsed.current = 0;
      return p;
    });
  }, []);

  const closeViewer = useCallback(() => {
    clearInterval(timerRef.current);
    setViewing(false);
    setQueue([]);
    setQueueIndex(0);
    setProgress(0);
    elapsed.current = 0;
  }, []);

  // Start/restart timer when story changes or viewer opens
  useEffect(() => {
    if (!viewing || paused) return;
    startTimer();
    return () => clearInterval(timerRef.current);
  }, [viewing, queueIndex, paused]);

  // Pause/resume
  const handlePause = () => {
    if (!viewing) return;
    if (!paused) {
      clearInterval(timerRef.current);
      elapsed.current = Date.now() - startedAt.current;
      setPaused(true);
    } else {
      setPaused(false);
    }
  };

  // ── Delete story ──────────────────────────────────────────────────────────
  const deleteStory = async (storyId) => {
    if (!confirm("Delete this story?")) return;
    try {
      await mediaAPI.deleteStory(storyId);
      setMyStories((s) => s.filter((x) => x.storyId !== storyId));
      setFeedStories((s) => s.filter((x) => x.storyId !== storyId));
      // If we deleted the currently-viewed story, go next
      if (queue[queueIndex]?.storyId === storyId) {
        if (queue.length === 1) {
          closeViewer();
        } else {
          goNextRef.current();
        }
      }
    } catch {
      alert("Delete failed");
    }
  };

  const currentStory = queue[queueIndex];

  // ── Unique authors in feed (group by author) ──────────────────────────────
  // Show one circle per unique author — clicking opens all their stories
  const authorMap = new Map();
  for (const s of feedStories) {
    if (!authorMap.has(s.authorId)) authorMap.set(s.authorId, []);
    authorMap.get(s.authorId).push(s);
  }

  const hasAnything = myStories.length > 0 || authorMap.size > 0;

  if (!user || (!hasAnything && !loading))
    return (
      <div className="cs-card p-3 mb-4">
        <div className="flex items-center gap-3">
          <Link
            to="/create-story"
            className="flex flex-col items-center gap-1 shrink-0 group"
          >
            <div className="w-14 h-14 rounded-full border-2 border-dashed border-bg-border group-hover:border-brand flex items-center justify-center transition-colors bg-bg-elevated">
              <RiAddLine className="w-5 h-5 text-text-muted group-hover:text-brand transition-colors" />
            </div>
            <span className="text-[10px] font-mono text-text-muted group-hover:text-text-secondary">
              Add Story
            </span>
          </Link>
          <span className="text-xs font-mono text-text-muted">
            No stories yet. Be the first!
          </span>
        </div>
      </div>
    );

  return (
    <>
      {/* ── STORIES BAR ──────────────────────────────────────────────────── */}
      <div className="cs-card p-3 mb-4">
        <div
          className="flex items-center gap-3 overflow-x-auto pb-1"
          style={{ scrollbarWidth: "none" }}
        >
          {/* Add story button */}
          <Link
            to="/create-story"
            className="flex flex-col items-center gap-1 shrink-0 group"
          >
            <div className="w-14 h-14 rounded-full border-2 border-dashed border-bg-border group-hover:border-brand flex items-center justify-center transition-colors bg-bg-elevated">
              <RiAddLine className="w-5 h-5 text-text-muted group-hover:text-brand transition-colors" />
            </div>
            <span className="text-[10px] font-mono text-text-muted group-hover:text-text-secondary">
              Add Story
            </span>
          </Link>

          {/* My own stories — shown first with a special ring */}
          {myStories.length > 0 && (
            <button
              onClick={() => openViewer(myStories, 0)}
              className="flex flex-col items-center gap-1 shrink-0 group"
            >
              <div
                className="w-14 h-14 rounded-full p-0.5 transition-all group-hover:shadow-glow"
                style={{
                  background: "linear-gradient(135deg, #FF4500, #FF6534)",
                }}
              >
                <div className="w-full h-full rounded-full overflow-hidden bg-bg-elevated border-2 border-bg-card">
                  {myStories[0].mediaType === "IMAGE" ? (
                    <img
                      src={myStories[0].mediaUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <video
                      src={myStories[0].mediaUrl}
                      className="w-full h-full object-cover"
                      muted
                    />
                  )}
                </div>
              </div>
              <span className="text-[10px] font-mono text-brand max-w-[56px] truncate">
                My Story {myStories.length > 1 && `(${myStories.length})`}
              </span>
            </button>
          )}

          {/* Other users' stories — one circle per author */}
          {[...authorMap.entries()].map(([authorId, authorStories]) => (
            <button
              key={authorId}
              onClick={() => openViewer(authorStories, 0)}
              className="flex flex-col items-center gap-1 shrink-0 group"
            >
              <div className="w-14 h-14 rounded-full border-2 border-brand p-0.5 transition-all group-hover:border-brand-light group-hover:shadow-glow">
                <div className="w-full h-full rounded-full overflow-hidden bg-bg-elevated">
                  {authorStories[0].mediaType === "IMAGE" ? (
                    <img
                      src={authorStories[0].mediaUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <video
                      src={authorStories[0].mediaUrl}
                      className="w-full h-full object-cover"
                      muted
                    />
                  )}
                </div>
              </div>
              <span className="text-[10px] font-mono text-text-muted group-hover:text-text-secondary max-w-[56px] truncate">
                u/{authorId}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ── STORY VIEWER MODAL ───────────────────────────────────────────── */}
      {viewing && currentStory && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center animate-fade-in">
          {/* Backdrop click closes */}
          <div className="absolute inset-0" onClick={closeViewer} />

          {/* Story container */}
          <div
            className="relative w-full max-w-xs mx-4 z-10"
            style={{ aspectRatio: "9/16", maxHeight: "90vh" }}
          >
            {/* Progress bars — one per story in queue */}
            <div className="absolute top-3 left-3 right-3 flex gap-1 z-20">
              {queue.map((s, i) => (
                <div
                  key={s.storyId}
                  className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden"
                >
                  <div
                    className="h-full bg-white rounded-full transition-none"
                    style={{
                      width:
                        i < queueIndex
                          ? "100%"
                          : i === queueIndex
                            ? `${progress}%`
                            : "0%",
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Media — tap left/right halves to navigate */}
            <div
              className="w-full h-full rounded-2xl overflow-hidden relative bg-bg-elevated"
              onMouseDown={handlePause}
              onMouseUp={handlePause}
              onTouchStart={handlePause}
              onTouchEnd={handlePause}
            >
              {currentStory.mediaType === "IMAGE" ? (
                <img
                  src={currentStory.mediaUrl}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <video
                  src={currentStory.mediaUrl}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              )}

              {/* Left tap — go prev */}
              <div
                className="absolute left-0 top-0 w-1/3 h-full z-10 cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
              />

              {/* Right tap — go next */}
              <div
                className="absolute right-0 top-0 w-1/3 h-full z-10 cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  goNextRef.current();
                }}
              />

              {/* Top bar — author + close */}
              <div className="absolute top-8 left-3 right-3 flex items-center justify-between z-20">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-brand/40 border border-brand/60 flex items-center justify-center">
                    <span className="text-white font-bold text-xs">
                      {String(currentStory.authorId)[0]}
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-mono text-white font-semibold">
                      u/{currentStory.authorId}
                    </div>
                    <div className="text-[10px] font-mono text-white/60">
                      {currentStory.createdAt
                        ? formatDistanceToNow(
                            new Date(currentStory.createdAt),
                            { addSuffix: true },
                          )
                        : ""}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {/* Delete — only shown to story author */}
                  {user?.userId === currentStory.authorId && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteStory(currentStory.storyId);
                      }}
                      className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center
                                 text-white hover:bg-danger/80 transition-colors z-30"
                    >
                      <RiDeleteBinLine className="w-4 h-4" />
                    </button>
                  )}
                  {/* Close */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      closeViewer();
                    }}
                    className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center
                               text-white hover:bg-black/60 transition-colors text-lg z-30"
                  >
                    ×
                  </button>
                </div>
              </div>

              {/* Caption */}
              {currentStory.caption && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 p-4 z-20">
                  <p className="text-sm text-white font-body">
                    {currentStory.caption}
                  </p>
                </div>
              )}
            </div>

            {/* Footer — views + expiry */}
            <div className="mt-2 flex items-center justify-between px-1">
              <div className="flex items-center gap-1 text-xs font-mono text-white/60">
                <RiEyeLine className="w-3.5 h-3.5" />
                {currentStory.viewsCount} views
              </div>
              <div className="text-[10px] font-mono text-white/40">
                {currentStory.expiresAt
                  ? `Expires ${formatDistanceToNow(new Date(currentStory.expiresAt), { addSuffix: true })}`
                  : "24h story"}
              </div>
              {/* Story counter */}
              <div className="text-[10px] font-mono text-white/40">
                {queueIndex + 1} / {queue.length}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
