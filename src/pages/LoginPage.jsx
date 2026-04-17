import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-brand rounded-cs-lg flex items-center justify-center mx-auto mb-3">
            <span className="text-white font-display font-extrabold text-xl">
              C
            </span>
          </div>
          <h1 className="font-display font-extrabold text-text-primary text-2xl tracking-tight">
            Connect<span className="text-brand">Sphere</span>
          </h1>
          <p className="font-mono text-xs text-text-muted mt-1">{subtitle}</p>
        </div>

        <div className="cs-card p-6 shadow-glow">
          <h2 className="font-display font-bold text-text-primary text-lg mb-5">
            {title}
          </h2>
          {children}
        </div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success("Welcome back!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Log In" subtitle="Share moments. Build connections.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-mono text-text-muted mb-1.5">
            Email
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="cs-input"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="block text-xs font-mono text-text-muted mb-1.5">
            Password
          </label>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) =>
              setForm((f) => ({ ...f, password: e.target.value }))
            }
            className="cs-input"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="cs-btn-primary w-full py-2.5 mt-2"
        >
          {loading ? "Logging in..." : "Log In"}
        </button>
      </form>

      <div className="mt-5 pt-4 border-t border-bg-border text-center">
        <p className="text-xs font-mono text-text-muted">
          New to ConnectSphere?{" "}
          <Link
            to="/register"
            className="text-brand hover:underline font-medium"
          >
            Sign up
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    email: "",
    passwordHash: "",
    fullName: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.passwordHash.length < 8) {
      toast.error("Password must be 8+ characters");
      return;
    }
    setLoading(true);
    try {
      await register(form);
      toast.success("Account created!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const field = (key, label, type = "text", placeholder = "") => (
    <div>
      <label className="block text-xs font-mono text-text-muted mb-1.5">
        {label}
      </label>
      <input
        type={type}
        required
        value={form[key]}
        placeholder={placeholder}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        className="cs-input"
      />
    </div>
  );

  return (
    <AuthLayout title="Create Account" subtitle="Join the community today">
      <form onSubmit={handleSubmit} className="space-y-4">
        {field("username", "Username", "text", "unique_username")}
        {field("fullName", "Full Name", "text", "Your Name")}
        {field("email", "Email", "email", "you@example.com")}
        {field("passwordHash", "Password", "password", "8+ characters")}
        <button
          type="submit"
          disabled={loading}
          className="cs-btn-primary w-full py-2.5 mt-2"
        >
          {loading ? "Creating account..." : "Sign Up"}
        </button>
      </form>

      <div className="mt-5 pt-4 border-t border-bg-border text-center">
        <p className="text-xs font-mono text-text-muted">
          Already a member?{" "}
          <Link to="/login" className="text-brand hover:underline font-medium">
            Log in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}

export default LoginPage;
