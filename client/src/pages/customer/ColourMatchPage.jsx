import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts, money } from "../../data/store";
import { loadImageData } from "../../ai/browserImage";
import { SEASONS, analysePhoto, rankProductsForSeason } from "../../ai/skinTone";
import { colourHex } from "../../ai/colorScience";

const REASONS = {
  "no-skin": "We couldn't find enough skin in the centre of the photo. Use a front-facing photo where your face fills the middle of the frame.",
  "no-face": "That doesn't look like a face photo. Use a selfie where your face fills the middle of the frame.",
  unstable: "The lighting on your face varies too much. Try again in soft daylight, without strong shadows or filters.",
};

export default function ColourMatchPage() {
  const [state, setState] = useState({ status: "idle" });
  const products = useMemo(() => getProducts({ onlyActive: true }), []);
  const [category, setCategory] = useState("All");

  const onFile = async (file) => {
    if (!file) return;
    setState({ status: "busy" });
    try {
      const img = await loadImageData(file, 360);
      const result = analysePhoto(img);
      setState(result.ok ? { status: "done", result, preview: img.url } : { status: "error", message: REASONS[result.reason] || "Could not analyse that photo.", preview: img.url });
    } catch (e) {
      setState({ status: "error", message: e.message });
    }
  };

  const r = state.result;
  const season = r ? SEASONS[r.season] : null;
  const ranked = useMemo(() => {
    if (!r) return [];
    const pool = category === "All" ? products : products.filter((p) => p.category === category);
    return rankProductsForSeason(r.season, pool).slice(0, 8);
  }, [r, products, category]);

  return (
    <div className="pg-wrap">
      <div className="pg-head">
        <p className="pg-eyebrow"><Link to="/studio">WEARHUB STUDIO</Link></p>
        <h1>Colour match</h1>
        <p className="pg-sub">Take or upload a selfie in daylight, facing the camera, without filters. The photo stays on your device.</p>
      </div>

      <div className="st-split">
        <div className="pg-card st-upload">
          <label className="st-drop">
            <input type="file" accept="image/*" capture="user" onChange={(e) => onFile(e.target.files?.[0])} />
            {state.preview ? <img src={state.preview} alt="Your photo" /> : <span>Choose a photo or take a selfie</span>}
          </label>
          {state.status === "busy" && <p className="st-note">Reading your skin tone…</p>}
          {state.status === "error" && <p className="pg-notice pg-notice-err">{state.message}</p>}
        </div>

        <div>
          {!r && state.status !== "busy" && (
            <div className="pg-card st-empty">
              <h3>What you will get</h3>
              <p>Your undertone (cool, neutral or warm), your depth, your colour season, a palette of shades that flatter you and the pieces in our collection that match.</p>
            </div>
          )}
          {r && (
            <div className="pg-card st-result">
              <div className="st-skin">
                <span className="st-skin-dot" style={{ background: r.skinHex }} aria-hidden="true" />
                <div>
                  <h2>{r.season}</h2>
                  <p>{season.tagline}</p>
                </div>
                <div className="st-conf"><b>{r.confidence}%</b><small>confidence</small></div>
              </div>
              <dl className="st-facts">
                <div><dt>Undertone</dt><dd>{r.undertone}</dd></div>
                <div><dt>Depth</dt><dd>{r.depth}</dd></div>
                <div><dt>Skin sample</dt><dd>{r.skinHex}</dd></div>
              </dl>
              <h4>Your best colours</h4>
              <div className="st-swatches">
                {season.best.map(([n, hex]) => <span key={n} title={n}><i style={{ background: hex }} />{n}</span>)}
              </div>
              <h4>Go easy on</h4>
              <div className="st-swatches muted">
                {season.avoid.map(([n, hex]) => <span key={n} title={n}><i style={{ background: hex }} />{n}</span>)}
              </div>
              <p className="st-note">{season.tip}</p>
              {r.confidence < 70 && <p className="st-note">Confidence is moderate. Lighting changes undertone readings, so try a second photo by a window.</p>}
            </div>
          )}
        </div>
      </div>

      {r && (
        <section className="st-section">
          <div className="st-bar">
            <h2>Matched to your palette</h2>
            <div className="st-tabs" role="tablist">
              {["All", "Women", "Men", "Kids", "Accessories"].map((c) => (
                <button key={c} role="tab" aria-selected={category === c} className={category === c ? "on" : ""} onClick={() => setCategory(c)}>{c}</button>
              ))}
            </div>
          </div>
          <div className="st-match-grid">
            {ranked.map(({ product, score, colour, hex, why }) => (
              <Link key={product.id} to={`/product/${product.id}`} className="st-match">
                <img src={product.image} alt={product.name} />
                <b>{product.name}</b>
                <span className="st-chip"><i style={{ background: hex || colourHex(colour) }} />{colour}</span>
                <small>{why}</small>
                <div className="st-score"><i style={{ width: `${score}%` }} /><em>{score}% match</em></div>
                <span>{money(product.price)}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
