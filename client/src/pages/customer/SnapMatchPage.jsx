import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts, money } from "../../data/store";
import { loadImageData, productDescriptors } from "../../ai/browserImage";
import { describeImage, rankBySimilarity } from "../../ai/imageDescriptor";

export default function SnapMatchPage() {
  const products = useMemo(() => getProducts({ onlyActive: true }), []);
  const [state, setState] = useState({ status: "idle" });

  const onFile = async (file) => {
    if (!file) return;
    setState({ status: "busy" });
    try {
      const img = await loadImageData(file, 256);
      const query = describeImage(img);
      const catalogue = await productDescriptors(products);
      setState({ status: "done", preview: img.url, query, results: rankBySimilarity(query, catalogue).slice(0, 8) });
    } catch (e) {
      setState({ status: "error", message: e.message });
    }
  };

  return (
    <div className="pg-wrap">
      <div className="pg-head">
        <p className="pg-eyebrow"><Link to="/studio">WEARHUB STUDIO</Link></p>
        <h1>Snap and match</h1>
        <p className="pg-sub">Upload a photo of an outfit, fabric or print you like. We compare its colours, tones and texture with every piece in our collection. Matching is by look, not by garment type.</p>
      </div>

      <div className="st-split">
        <div className="pg-card st-upload">
          <label className="st-drop">
            <input type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} />
            {state.preview ? <img src={state.preview} alt="Your photo" /> : <span>Choose a photo</span>}
          </label>
          {state.status === "busy" && <p className="st-note">Comparing with the collection…</p>}
          {state.status === "error" && <p className="pg-notice pg-notice-err">{state.message}</p>}
          {state.query && (
            <>
              <h4>Colours we found</h4>
              <div className="st-swatches">
                {state.query.palette.map((c) => <span key={c.hex} title={c.name}><i style={{ background: c.hex }} />{c.name} {Math.round(c.weight * 100)}%</span>)}
              </div>
            </>
          )}
        </div>

        <div>
          {state.results ? (
            <div className="st-match-grid two">
              {state.results.map(({ product, score, descriptor }) => (
                <Link key={product.id} to={`/product/${product.id}`} className="st-match">
                  <img src={product.image} alt={product.name} />
                  <b>{product.name}</b>
                  <div className="st-dots">{descriptor.palette.slice(0, 4).map((c) => <i key={c.hex} style={{ background: c.hex }} title={c.name} />)}</div>
                  <div className="st-score"><i style={{ width: `${score}%` }} /><em>{score}% similar</em></div>
                  <span>{money(product.price)}</span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="pg-card st-empty"><h3>Your matches appear here</h3><p>Best results come from a single outfit on a plain background.</p></div>
          )}
        </div>
      </div>
    </div>
  );
}
