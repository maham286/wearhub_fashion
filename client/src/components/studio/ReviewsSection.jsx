import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { addReview, deleteReview, getReviews, ratingSummary } from "../../data/store";
import { aspectSentiment } from "../../ai/sentiment";

const Stars = ({ value, size = 16 }) => (
  <span className="st-stars" aria-label={`${value} out of 5`} style={{ fontSize: size }}>
    {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= Math.round(value) ? "on" : ""}>★</i>)}
  </span>
);
export { Stars };

export default function ReviewsSection({ product }) {
  const { user, isAdmin } = useAuth();
  const [version, setVersion] = useState(0);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [msg, setMsg] = useState(null);

  const reviews = useMemo(() => getReviews(product.id), [product.id, version]);
  const summary = useMemo(() => ratingSummary(product.id), [product.id, version]);
  const mine = user && reviews.some((r) => r.userId === user.id);

  const aspects = useMemo(() => {
    const tally = {};
    reviews.forEach((r) => Object.entries(aspectSentiment(r.text)).forEach(([a, l]) => {
      tally[a] ||= { positive: 0, negative: 0 };
      if (l !== "neutral") tally[a][l]++;
    }));
    return Object.entries(tally).filter(([, v]) => v.positive + v.negative >= 2);
  }, [reviews]);

  const submit = (e) => {
    e.preventDefault();
    const res = addReview({ productId: product.id, user, rating, title, text });
    if (!res.ok) { setMsg({ err: true, text: res.message }); return; }
    setRating(0); setTitle(""); setText("");
    setMsg({ text: "Thanks, your review is live." });
    setVersion((v) => v + 1);
  };

  return (
    <section className="section st-reviews" id="reviews">
      <div className="section-heading"><h2>Customer reviews</h2></div>

      <div className="st-rev-grid">
        <div className="st-rev-sum">
          <div className="st-rev-score">{summary.count ? summary.avg.toFixed(1) : "–"}</div>
          <Stars value={summary.avg} size={20} />
          <p>{summary.count} {summary.count === 1 ? "review" : "reviews"}</p>
          {[5, 4, 3, 2, 1].map((n) => (
            <div className="st-dist" key={n}>
              <span>{n}★</span>
              <div><i style={{ width: `${summary.count ? (summary.dist[n - 1] / summary.count) * 100 : 0}%` }} /></div>
              <small>{summary.dist[n - 1]}</small>
            </div>
          ))}
          {aspects.length > 0 && (
            <div className="st-aspects">
              {aspects.map(([a, v]) => (
                <span key={a} className={v.positive >= v.negative ? "pos" : "neg"}>
                  {a} {v.positive >= v.negative ? "praised" : "criticised"}
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          {!user ? (
            <p className="st-note"><Link to="/login">Sign in</Link> to write a review.</p>
          ) : mine ? (
            <p className="st-note">You have reviewed this product. Thank you.</p>
          ) : (
            <form className="st-rev-form" onSubmit={submit}>
              <h3>Write a review</h3>
              <div className="st-rate" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} role="radio" aria-checked={rating === n} className={n <= rating ? "on" : ""} onClick={() => setRating(n)} aria-label={`${n} star${n > 1 ? "s" : ""}`}>★</button>
                ))}
              </div>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Headline (optional)" maxLength={80} />
              <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="How were the fabric, fit and delivery? English or Roman Urdu both work." maxLength={800} />
              {msg && <p className={msg.err ? "pg-notice pg-notice-err" : "pg-notice pg-notice-ok"}>{msg.text}</p>}
              <button className="pg-btn" type="submit">Post review</button>
            </form>
          )}

          <ul className="st-rev-list">
            {reviews.length === 0 && <li className="st-note">No reviews yet. Be the first to share how it fits.</li>}
            {reviews.map((r) => (
              <li key={r.id}>
                <div className="st-rev-head">
                  <Stars value={r.rating} />
                  <b>{r.userName}</b>
                  {r.verified && <span className="st-verified">Verified purchase</span>}
                  <small>{new Date(r.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</small>
                </div>
                {r.title && <h4>{r.title}</h4>}
                <p>{r.text}</p>
                {(isAdmin || user?.id === r.userId) && (
                  <button className="pg-link-btn" onClick={() => { deleteReview(r.id); setVersion((v) => v + 1); }}>Delete</button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
