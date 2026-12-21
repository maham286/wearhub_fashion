import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getProduct } from "../../data/store";
import { bodyShape, fabricNeeded, kidsSize, nearestAvailable, pickFabricOption, predictSize, validateBody } from "../../ai/sizeAdvisor";
import { COLOUR_HEX } from "../../ai/colorScience";
import AvatarPreview, { garmentKind } from "../../components/studio/AvatarPreview";

const DEFAULT_COLOURS = ["Beige", "Black", "Navy Blue", "Maroon", "Emerald", "Pink"];

export default function SizeAdvisorPage() {
  const [params] = useSearchParams();
  const product = params.get("product") ? getProduct(params.get("product")) : null;
  const startGender = product ? (product.category === "Men" ? "men" : product.category === "Kids" ? "kids" : "women") : "women";

  const [gender, setGender] = useState(startGender);
  const [f, setF] = useState({ height: "", weight: "", bust: "", chest: "", waist: "", hip: "", age: "", fit: "regular" });
  const [colour, setColour] = useState(params.get("colour") || product?.colors?.[0] || "Beige");
  const [kind, setKind] = useState(product ? garmentKind(product) : "kurta");
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  const isKids = gender === "kids";
  const errors = useMemo(() => (isKids ? {} : validateBody({ gender, height: f.height, weight: f.weight })), [gender, f.height, f.weight, isKids]);
  const ready = isKids ? Number(f.height) > 60 || Number(f.age) > 0 : Object.keys(errors).length === 0 && f.height && f.weight;

  const result = useMemo(() => {
    if (!ready) return null;
    if (isKids) return { kids: kidsSize({ age: f.age, height: f.height }, product?.sizes) };
    const size = predictSize({ gender, ...f, bust: f.bust, chest: f.chest });
    const m = size.measurements;
    const shape = gender === "women" && f.bust && f.waist && f.hip ? bodyShape({ bust: f.bust, waist: f.waist, hip: f.hip }) : null;
    return { size, m, shape };
  }, [ready, isKids, gender, f, product]);

  const fabric = useMemo(() => {
    if (!ready) return null;
    const h = Number(f.height) || (isKids ? 100 : 0);
    if (!h) return null;
    const base = isKids ? fabricNeeded({ height: h, kids: true }) : fabricNeeded({ gender, height: h, bust: result?.m?.bust, chest: result?.m?.chest, hip: result?.m?.hip, waist: result?.m?.waist });
    return base;
  }, [ready, f.height, isKids, gender, result]);

  const available = product?.sizes || [];
  const offered = result?.size && available.length ? nearestAvailable(result.size.size, available) : null;
  const fabricOption = fabric && product?.type === "Unstitched" ? pickFabricOption(fabric.total, available) : null;
  const colours = product?.colors?.length ? product.colors : DEFAULT_COLOURS;

  return (
    <div className="pg-wrap">
      <div className="pg-head">
        <p className="pg-eyebrow"><Link to="/studio">WEARHUB STUDIO</Link></p>
        <h1>Size and fabric</h1>
        {product && <p className="pg-sub">Sizing for <Link to={`/product/${product.id}`}><b>{product.name}</b></Link>.</p>}
      </div>

      <div className="st-seg" role="tablist" aria-label="Who is this for">
        {[["women", "Women"], ["men", "Men"], ["kids", "Kids"]].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={gender === k} className={gender === k ? "on" : ""} onClick={() => setGender(k)}>{l}</button>
        ))}
      </div>

      <div className="st-split">
        <form className="pg-card" onSubmit={(e) => e.preventDefault()} noValidate>
          <div className="pg-two">
            <label className="pg-field"><span>HEIGHT (CM)</span><input inputMode="numeric" value={f.height} onChange={set("height")} placeholder={isKids ? "e.g. 107" : "e.g. 165"} />{errors.height && f.height && <em className="pg-err">{errors.height}</em>}</label>
            {isKids
              ? <label className="pg-field"><span>AGE (YEARS)</span><input inputMode="decimal" value={f.age} onChange={set("age")} placeholder="e.g. 5" /></label>
              : <label className="pg-field"><span>WEIGHT (KG)</span><input inputMode="numeric" value={f.weight} onChange={set("weight")} placeholder="e.g. 60" />{errors.weight && f.weight && <em className="pg-err">{errors.weight}</em>}</label>}
          </div>

          {!isKids && (
            <>
              <p className="st-note">Optional: measurements from a tape (cm) make the result sharper.</p>
              <div className={gender === "women" ? "pg-three" : "pg-two"}>
                {gender === "women"
                  ? <label className="pg-field"><span>BUST</span><input inputMode="numeric" value={f.bust} onChange={set("bust")} /></label>
                  : <label className="pg-field"><span>CHEST</span><input inputMode="numeric" value={f.chest} onChange={set("chest")} /></label>}
                <label className="pg-field"><span>WAIST</span><input inputMode="numeric" value={f.waist} onChange={set("waist")} /></label>
                {gender === "women" && <label className="pg-field"><span>HIPS</span><input inputMode="numeric" value={f.hip} onChange={set("hip")} /></label>}
              </div>
              <label className="pg-field"><span>PREFERRED FIT</span>
                <select value={f.fit} onChange={set("fit")}><option value="slim">Slim</option><option value="regular">Regular</option><option value="relaxed">Relaxed</option></select>
              </label>
            </>
          )}
        </form>

        <div>
          {!result && <div className="pg-card st-empty"><h3>Your result</h3><p>Enter {isKids ? "your child's height or age" : "your height and weight"} to see a size, a fit preview and the fabric you need for an unstitched suit.</p></div>}

          {result?.kids && (
            <div className="pg-card st-result">
              <div className="st-big"><span>Suggested size</span><b>{result.kids.size}</b></div>
              {product && (result.kids.offered
                ? <p className="st-note">This product offers <b>{result.kids.offered}</b>{result.kids.offered !== result.kids.size ? ", the closest available." : "."}</p>
                : <p className="st-note">This product has no kids sizes listed.</p>)}
              {result.kids.growRoom && <p className="st-note">Your child is toward the top of this size. Consider the next size up for room to grow.</p>}
            </div>
          )}

          {result?.size && (
            <div className="pg-card st-result">
              <div className="st-skin">
                <div className="st-big"><span>Suggested size</span><b>{result.size.size}</b></div>
                <div className="st-conf"><b>{result.size.confidence}%</b><small>confidence</small></div>
              </div>
              {offered && <p className="st-note">{product.name} is available in <b>{offered}</b>{offered !== result.size.size ? ", the closest to your size." : "."}</p>}
              <div className="st-probs">
                {result.size.probs.slice(0, 3).map((p) => (
                  <div key={p.size}><span>{p.size}</span><div><i style={{ width: `${Math.round(p.p * 100)}%` }} /></div><small>{Math.round(p.p * 100)}%</small></div>
                ))}
              </div>
              {result.size.notes.map((n) => <p className="st-note" key={n}>{n}</p>)}
              <p className="st-note">Measurements used: {Object.entries(result.m).map(([k, v]) => `${k} ${v} cm`).join(", ")}{result.size.estimated ? " (estimated)" : ""}.</p>
              {result.shape && (
                <div className="st-shape"><h4>{result.shape.name} silhouette</h4><p>{result.shape.tip}</p></div>
              )}
            </div>
          )}
        </div>
      </div>

      {result?.size && (
        <section className="st-section st-fit">
          <div>
            <h2>Fit preview</h2>
            <p className="st-note">A figure drawn from your measurements. The garment is shown with the ease of a {f.fit} fit.</p>
            <div className="st-swatches pick" role="radiogroup" aria-label="Garment colour">
              {colours.map((c) => (
                <button key={c} role="radio" aria-checked={colour === c} className={colour === c ? "on" : ""} onClick={() => setColour(c)}><i style={{ background: COLOUR_HEX[c] || COLOUR_HEX.Default }} />{c}</button>
              ))}
            </div>
            <label className="pg-field" style={{ maxWidth: 220 }}><span>GARMENT</span>
              <select value={kind} onChange={(e) => setKind(e.target.value)}>
                <option value="kurta">Kurta / kameez</option><option value="shirt">Shirt</option><option value="maxi">Maxi</option><option value="waistcoat">Waistcoat</option>
              </select>
            </label>
          </div>
          <AvatarPreview
            gender={gender}
            height={Number(f.height)}
            chest={Math.round(result.m.bust || result.m.chest)}
            waist={Math.round(result.m.waist)}
            hip={Math.round(result.m.hip || result.m.chest * 0.98)}
            colour={colour} kind={kind} fit={f.fit}
          />
        </section>
      )}

      {fabric && (
        <section className="st-section">
          <h2>Fabric for an unstitched suit</h2>
          <div className="pg-card st-fabric">
            <table className="st-table">
              <tbody>
                {fabric.pieces.map((p) => <tr key={p.name}><td>{p.name}</td><td>{p.m.toFixed(2)} m</td></tr>)}
                <tr className="tot"><td>Total</td><td>{fabric.total.toFixed(2)} m</td></tr>
              </tbody>
            </table>
            <div>
              {fabricOption && (fabricOption.enough
                ? <p>Choose <b>{fabricOption.label}</b> for this product.</p>
                : <p className="pg-notice pg-notice-err">The largest option, {fabricOption.label}, is about {fabricOption.short} m short. Contact us about a custom length.</p>)}
              <p className="st-note">An estimate for standard cuts. Tailors differ, so keep a small margin for printed fabric that needs matching. Based on a kameez length of about 58–62% of height.</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
