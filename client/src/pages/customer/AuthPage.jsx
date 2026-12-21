import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AuthPage({ mode = "login" }) {
  const isSignup = mode === "signup";
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={user.role === "admin" ? "/admin" : from || "/account"} replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (isSignup) {
      if (form.name.trim().length < 3) return setError("Please enter your full name.");
      if (!/^(03\d{2}-?\d{7}|\+923\d{9})$/.test(form.phone.trim()))
        return setError("Enter a valid phone number, e.g. 0300-1234567.");
      if (form.password.length < 6) return setError("Password must be at least 6 characters.");
      if (form.password !== form.confirm) return setError("Passwords do not match.");
    }

    setBusy(true);
    const res = isSignup
      ? await register({ name: form.name, email: form.email, phone: form.phone, password: form.password })
      : await login(form.email, form.password);
    setBusy(false);

    if (!res.ok) return setError(res.message);
    navigate(res.user.role === "admin" ? "/admin" : from || "/account", { replace: true });
  };

  return (
    <div className="pg-auth">
      <div className="pg-auth-art">
        <img src="/images/hero-image-2.png" alt="WearHub collection" />
        <div>
          <p>WEARHUB FASHION</p>
          <h2>{isSignup ? "Join the family." : "Welcome back."}</h2>
        </div>
      </div>

      <div className="pg-auth-form">
        <form onSubmit={submit} noValidate>
          <p className="pg-eyebrow">{isSignup ? "CREATE ACCOUNT" : "SIGN IN"}</p>
          <h1>{isSignup ? "Create your account" : "Login to your account"}</h1>
          <p className="pg-sub">
            {isSignup
              ? "Track orders, save your details and checkout faster."
              : "Enter your details to continue shopping."}
          </p>

          {error && <div className="pg-notice pg-notice-err">{error}</div>}

          {isSignup && (
            <label className="pg-field">
              <span>FULL NAME</span>
              <input value={form.name} onChange={set("name")} placeholder="Ayesha Khan" autoComplete="name" />
            </label>
          )}

          <label className="pg-field">
            <span>EMAIL</span>
            <input type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" autoComplete="email" required />
          </label>

          {isSignup && (
            <label className="pg-field">
              <span>PHONE</span>
              <input value={form.phone} onChange={set("phone")} placeholder="0300-1234567" autoComplete="tel" />
            </label>
          )}

          <label className="pg-field">
            <span>PASSWORD</span>
            <div className="pg-pw">
              <input
                type={showPw ? "text" : "password"}
                value={form.password}
                onChange={set("password")}
                placeholder="••••••••"
                autoComplete={isSignup ? "new-password" : "current-password"}
                required
              />
              <button type="button" onClick={() => setShowPw(!showPw)}>{showPw ? "HIDE" : "SHOW"}</button>
            </div>
          </label>

          {isSignup && (
            <label className="pg-field">
              <span>CONFIRM PASSWORD</span>
              <input type={showPw ? "text" : "password"} value={form.confirm} onChange={set("confirm")} placeholder="••••••••" autoComplete="new-password" />
            </label>
          )}

          {!isSignup && (
            <div className="pg-row-end">
              <Link to="/forgot-password">Forgot password?</Link>
            </div>
          )}

          <button className="pg-btn" disabled={busy}>
            {busy ? "PLEASE WAIT..." : isSignup ? "CREATE ACCOUNT" : "SIGN IN"}
          </button>

          <p className="pg-switch">
            {isSignup ? "Already have an account?" : "New to WearHub?"}{" "}
            <Link to={isSignup ? "/login" : "/signup"} state={location.state}>
              {isSignup ? "Sign in" : "Create an account"}
            </Link>
          </p>

          {!isSignup && (
            <p className="pg-demo">Demo customer: demo@wearhub.com / demo123</p>
          )}
        </form>
      </div>
    </div>
  );
}
