import React, { useState, useEffect } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { notifAPI, searchAPI } from "../../api";
import {
  RiHome5Line,
  RiHome5Fill,
  RiSearchLine,
  RiBellLine,
  RiBellFill,
  RiAddCircleLine,
  RiUserLine,
  RiLogoutBoxLine,
  RiFireLine,
  RiHashtag,
  RiMenuLine,
  RiCloseLine,
  RiSettings3Line,
  RiCameraLine,
} from "react-icons/ri";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);
  const [trending, setTrending] = useState([]);
  const [searchQ, setSearchQ] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    if (user) {
      notifAPI
        .getUnread(user.userId)
        .then((r) => setUnread(r.data))
        .catch(() => {});
      const interval = setInterval(() => {
        notifAPI
          .getUnread(user.userId)
          .then((r) => setUnread(r.data))
          .catch(() => {});
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    searchAPI
      .trending(10)
      .then((r) => setTrending(r.data))
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQ.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQ.trim())}`);
      setSearchQ("");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-bg-base">
      {/* ── TOP NAVBAR ─────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-bg-card border-b border-bg-border h-12 flex items-center px-4 gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 bg-brand rounded-cs flex items-center justify-center">
            <span className="text-white font-display font-extrabold text-sm">
              C
            </span>
          </div>
          <span className="font-display font-bold text-text-primary hidden sm:block text-base tracking-tight">
            Connect<span className="text-brand">Sphere</span>
          </span>
        </Link>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 max-w-xl">
          <div className="relative">
            <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
            <input
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search posts, users, #tags..."
              className="cs-input pl-9 py-1.5 text-xs h-8"
            />
          </div>
        </form>

        {/* Right actions */}
        <div className="flex items-center gap-1 ml-auto">
          {user ? (
            <>
              <Link
                to="/create"
                className="cs-btn-primary hidden sm:flex items-center gap-1.5 text-xs py-1"
              >
                <RiAddCircleLine className="w-4 h-4" /> New Post
              </Link>
              <Link to="/notifications" className="relative nav-link px-2">
                {unread > 0 ? (
                  <RiBellFill className="w-5 h-5 text-brand" />
                ) : (
                  <RiBellLine className="w-5 h-5" />
                )}
                {unread > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-brand text-white text-[9px] font-mono font-semibold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                    {unread > 99 ? "99+" : unread}
                  </span>
                )}
              </Link>
              <Link to={`/profile/${user.userId}`} className="nav-link px-2">
                <div className="w-7 h-7 rounded-full bg-brand/20 border border-brand/30 flex items-center justify-center overflow-hidden">
                  {user.profilePicUrl ? (
                    <img
                      src={user.profilePicUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-brand font-display font-bold text-xs">
                      {user.username?.[0]?.toUpperCase()}
                    </span>
                  )}
                </div>
              </Link>
              <button
                onClick={handleLogout}
                className="nav-link px-2 hidden sm:flex"
              >
                <RiLogoutBoxLine className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="cs-btn-ghost text-xs py-1 px-3">
                Log In
              </Link>
              <Link to="/register" className="cs-btn-primary text-xs py-1 px-3">
                Sign Up
              </Link>
            </>
          )}
          <button
            className="sm:hidden nav-link px-2"
            onClick={() => setMobileMenu((v) => !v)}
          >
            {mobileMenu ? (
              <RiCloseLine className="w-5 h-5" />
            ) : (
              <RiMenuLine className="w-5 h-5" />
            )}
          </button>
        </div>
      </nav>

      {/* ── BODY ───────────────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto flex gap-6 px-4 py-4">
        {/* LEFT SIDEBAR */}
        <aside className="hidden lg:flex flex-col gap-1 w-56 shrink-0 sticky top-16 self-start">
          <NavItem
            to="/"
            icon={<RiHome5Line />}
            activeIcon={<RiHome5Fill />}
            label="Home"
            active={isActive("/")}
          />
          <NavItem
            to="/search"
            icon={<RiSearchLine />}
            label="Search"
            active={isActive("/search")}
          />
          {user && (
            <>
              <NavItem
                to="/notifications"
                icon={<RiBellLine />}
                activeIcon={<RiBellFill />}
                label="Notifications"
                active={isActive("/notifications")}
                badge={unread > 0 ? (unread > 99 ? "99+" : unread) : null}
              />
              <NavItem
                to={`/profile/${user.userId}`}
                icon={<RiUserLine />}
                label="Profile"
                active={location.pathname === `/profile/${user.userId}`}
              />
              <NavItem
                to="/settings"
                icon={<RiSettings3Line />}
                label="Settings"
                active={isActive("/settings")}
              />
              <Link
                to="/create"
                className="cs-btn-primary flex items-center justify-center gap-2 mt-2"
              >
                <RiAddCircleLine className="w-4 h-4" /> Create Post
              </Link>
              <Link
                to="/create-story"
                className="cs-btn-outline flex items-center justify-center gap-2"
              >
                <RiCameraLine className="w-4 h-4" /> Add Story
              </Link>
            </>
          )}

          {/* Trending hashtags */}
          {trending.length > 0 && (
            <div className="mt-4 pt-4 border-t border-bg-border">
              <div className="flex items-center gap-2 text-text-muted text-xs font-mono mb-2 px-1">
                <RiFireLine className="text-brand w-3.5 h-3.5" /> TRENDING
              </div>
              {trending.slice(0, 8).map((h) => (
                <Link
                  key={h.hashtagId}
                  to={`/tag/${h.tag}`}
                  className="flex items-center justify-between px-2 py-1 rounded-cs hover:bg-bg-elevated group transition-colors"
                >
                  <span className="flex items-center gap-1 text-xs font-mono text-text-secondary group-hover:text-brand transition-colors">
                    <RiHashtag className="w-3 h-3" />
                    {h.tag}
                  </span>
                  <span className="text-[10px] font-mono text-text-muted">
                    {h.postCount}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 min-w-0 animate-fade-in">
          <Outlet />
        </main>

        {/* RIGHT SIDEBAR */}
        <aside className="hidden xl:block w-72 shrink-0 sticky top-16 self-start space-y-4">
          {/* About card */}
          <div className="cs-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-brand rounded-cs flex items-center justify-center">
                <span className="text-white font-display font-extrabold text-sm">
                  C
                </span>
              </div>
              <div>
                <div className="font-display font-bold text-sm text-text-primary">
                  ConnectSphere
                </div>
                <div className="text-[11px] font-mono text-text-muted">
                  Share. Connect. Inspire.
                </div>
              </div>
            </div>
            <p className="text-xs text-text-secondary font-mono leading-relaxed mb-3">
              A community platform for sharing ideas, following people, and
              discovering trending content.
            </p>
            {!user && (
              <div className="flex flex-col gap-2">
                <Link
                  to="/register"
                  className="cs-btn-primary text-center text-xs"
                >
                  Join ConnectSphere
                </Link>
                <Link
                  to="/login"
                  className="cs-btn-outline text-center text-xs"
                >
                  Log In
                </Link>
              </div>
            )}
          </div>

          {/* Trending full list */}
          {trending.length > 0 && (
            <div className="cs-card p-4">
              <div className="flex items-center gap-2 text-text-muted text-xs font-mono mb-3">
                <RiFireLine className="text-brand w-3.5 h-3.5" /> TRENDING TODAY
              </div>
              <div className="space-y-1">
                {trending.map((h, i) => (
                  <Link
                    key={h.hashtagId}
                    to={`/tag/${h.tag}`}
                    className="flex items-center justify-between py-1.5 hover:bg-bg-elevated px-2 rounded-cs group transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-text-muted w-4">
                        {i + 1}
                      </span>
                      <span className="text-xs font-mono text-text-secondary group-hover:text-brand transition-colors">
                        #{h.tag}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-text-muted">
                      {h.postCount} posts
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* MOBILE MENU */}
      {mobileMenu && (
        <div className="fixed inset-0 z-40 bg-bg-base/95 sm:hidden p-6 pt-16 animate-fade-in">
          <div className="flex flex-col gap-2">
            <MobileNavItem
              to="/"
              label="Home"
              onClick={() => setMobileMenu(false)}
            />
            <MobileNavItem
              to="/search"
              label="Search"
              onClick={() => setMobileMenu(false)}
            />
            {user ? (
              <>
                <MobileNavItem
                  to="/notifications"
                  label={`Notifications ${unread > 0 ? `(${unread})` : ""}`}
                  onClick={() => setMobileMenu(false)}
                />
                <MobileNavItem
                  to={`/profile/${user.userId}`}
                  label="Profile"
                  onClick={() => setMobileMenu(false)}
                />
                <MobileNavItem
                  to="/create"
                  label="Create Post"
                  onClick={() => setMobileMenu(false)}
                />
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenu(false);
                  }}
                  className="text-left font-display font-semibold text-text-secondary py-3 border-t border-bg-border mt-2"
                >
                  Log Out
                </button>
              </>
            ) : (
              <>
                <MobileNavItem
                  to="/login"
                  label="Log In"
                  onClick={() => setMobileMenu(false)}
                />
                <MobileNavItem
                  to="/register"
                  label="Sign Up"
                  onClick={() => setMobileMenu(false)}
                />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function NavItem({ to, icon, activeIcon, label, active, badge }) {
  return (
    <Link to={to} className={`nav-link relative ${active ? "active" : ""}`}>
      <span className="w-5 h-5">
        {active && activeIcon ? activeIcon : icon}
      </span>
      <span>{label}</span>
      {badge && (
        <span className="ml-auto bg-brand text-white text-[9px] font-mono rounded-full min-w-[18px] h-4 flex items-center justify-center px-1">
          {badge}
        </span>
      )}
    </Link>
  );
}

function MobileNavItem({ to, label, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="font-display font-semibold text-text-primary text-lg py-3 border-b border-bg-border"
    >
      {label}
    </Link>
  );
}
