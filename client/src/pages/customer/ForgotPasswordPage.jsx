import { useState } from "react";
import { Link } from "react-router-dom";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="pg-center">
      <form
        className="pg-card pg-narrow"
        onSubmit={(e) => {
          e.preventDefault();
          if (email.includes("@")) setSent(true);
        }}
      >
        <p className="pg-eyebrow">PASSWORD HELP</p>
        <h1>Forgot your password?</h1>

        {sent ? (
          <>
            <div className="pg-notice pg-notice-ok">
              If an account exists for <b>{email}</b>, a reset link will be sent shortly.
            </div>
            <p className="pg-demo">(Demo: email sending needs the backend.)</p>
          </>
        ) : (
          <>
            <p className="pg-sub">Enter your email and we will send you a reset link.</p>
            <label className="pg-field">
              <span>EMAIL</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            </label>
            <button className="pg-btn">SEND RESET LINK</button>
          </>
        )}
        <p className="pg-switch"><Link to="/login">← Back to sign in</Link></p>
      </form>
    </div>
  );
}
