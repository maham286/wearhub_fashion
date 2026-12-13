const STEPS = ["pending", "processing", "shipped", "delivered"];

export default function OrderTracker({ status }) {
  if (status === "cancelled") return <p className="pg-cancelled">This order was cancelled.</p>;
  const at = STEPS.indexOf(status);
  return (
    <ol className="pg-track">
      {STEPS.map((s, i) => (
        <li key={s} className={i <= at ? "done" : ""}>
          <i>{i <= at ? "✓" : i + 1}</i>
          <span>{s}</span>
        </li>
      ))}
    </ol>
  );
}
