import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AdminLoginPage() {
  const { user, isAdmin, login, logout } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (isAdmin) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const res = await login(email, password);
    if (!res.ok) return setError(res.message);
    if (res.user.role !== "admin") {
      logout();
      return setError("This account does not have admin access.");
    }
    navigate("/admin", { replace: true });
  };

  return (
    <div className="ad-login">
      <form className="ad-login-card" onSubmit={submit}>
        <p className="ad-brand">WEARHUB</p>
        <h1>Admin Panel</h1>
        <p className="ad-muted">Sign in to manage products, orders and customers.</p>
        {user && !isAdmin && <div className="ad-alert">You are signed in as a customer. Use an admin account.</div>}
        {error && <div className="ad-alert">{error}</div>}
        <label>EMAIL<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></label>
        <label>PASSWORD<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        <button className="ad-btn ad-btn-primary">SIGN IN</button>
        <p className="ad-demo">Demo admin: admin@wearhub.com / admin123</p>
        <a href="/" className="ad-back">← Back to store</a>
      </form>
    </div>
  );
}
