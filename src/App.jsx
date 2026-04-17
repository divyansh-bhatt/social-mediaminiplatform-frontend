import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/layout/Layout";
import FeedPage from "./pages/FeedPage";
import PostPage from "./pages/PostPage";
import ProfilePage from "./pages/ProfilePage";
import { LoginPage } from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import SearchPage from "./pages/SearchPage";
import { HashtagPage } from "./pages/HashtagPage";
import NotificationsPage from "./pages/NotificationsPage";
import CreatePostPage from "./pages/CreatePostPage";
import SettingsPage from "./pages/SettingsPage";
import CreateStoryPage from "./pages/CreatestoryPage";

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function GuestRoute({ children }) {
  const { user } = useAuth();
  return !user ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route
          path="/login"
          element={
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestRoute>
              <RegisterPage />
            </GuestRoute>
          }
        />
        <Route path="/" element={<Layout />}>
          <Route index element={<FeedPage />} />
          <Route path="post/:id" element={<PostPage />} />
          <Route path="profile/:id" element={<ProfilePage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="tag/:tag" element={<HashtagPage />} />
          <Route
            path="notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="create"
            element={
              <ProtectedRoute>
                <CreatePostPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="create-story"
            element={
              <ProtectedRoute>
                <CreateStoryPage />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
