import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FREE_SHIPPING_OVER, PAYMENT_METHODS, SHIPPING_FEE, getOrder, getProducts, money } from "../../data/store";
import { useAuth } from "../../context/AuthContext";
import { STARTER_CHIPS, reply } from "../../ai/wearbot";

const WELCOME = {
  from: "bot",
  text: "Hi, I'm WearBot. Ask me for outfits by colour, occasion or budget, in English or Roman Urdu.",
  chips: STARTER_CHIPS.en,
};

export default function WearBot() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState([WELCOME]);
  const memory = useRef({});
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [msgs, open]);

  const send = (text) => {
    const q = text.trim();
    if (!q) return;
    const r = reply(q, {
      products: getProducts({ onlyActive: true }),
      user, getOrder,
      shipping: { fee: SHIPPING_FEE, freeOver: FREE_SHIPPING_OVER },
      payments: PAYMENT_METHODS,
      memory: memory.current,
    });
    memory.current = r.memory;
    setMsgs((m) => [...m, { from: "me", text: q }, { from: "bot", ...r }]);
    setInput("");
  };

  return (
    <>
      {!open && (
        <button className="bot-fab" onClick={() => setOpen(true)} aria-label="Open WearBot chat">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z" /></svg>
          <span>Ask WearBot</span>
        </button>
      )}
      {open && (
        <section className="bot-panel" role="dialog" aria-label="WearBot chat">
          <header>
            <div><b>WearBot</b><small>English · Roman Urdu</small></div>
            <button onClick={() => setOpen(false)} aria-label="Close chat">✕</button>
          </header>
          <div className="bot-log" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`bot-msg ${m.from}`}>
                <p>{m.text}</p>
                {m.products?.length > 0 && (
                  <div className="bot-products">
                    {m.products.map(({ product, reasons }) => (
                      <Link key={product.id} to={`/product/${product.id}`} onClick={() => setOpen(false)}>
                        <img src={product.image} alt="" />
                        <span><b>{product.name}</b><small>{money(product.price)}{reasons.length ? ` · ${reasons.join(", ")}` : ""}</small></span>
                      </Link>
                    ))}
                  </div>
                )}
                {m.actions?.length > 0 && (
                  <div className="bot-actions">
                    {m.actions.map((a) => (
                      <button key={a.to} onClick={() => { navigate(a.to); setOpen(false); }}>{a.label}</button>
                    ))}
                  </div>
                )}
                {m.chips?.length > 0 && i === msgs.length - 1 && (
                  <div className="bot-chips">
                    {m.chips.map((c) => <button key={c} onClick={() => send(c)}>{c}</button>)}
                  </div>
                )}
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="e.g. kala kurta 5000 se kam" aria-label="Message" />
            <button type="submit" disabled={!input.trim()}>Send</button>
          </form>
        </section>
      )}
    </>
  );
}
