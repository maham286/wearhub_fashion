import { useMemo } from "react";
import { Link } from "react-router-dom";
import { getProducts, money } from "../../data/store";
import { completeTheLook } from "../../ai/outfit";
import { colourHex } from "../../ai/colorScience";

export default function CompleteTheLook({ product, colour }) {
  const picks = useMemo(
    () => completeTheLook(product, colour, getProducts({ onlyActive: true })),
    [product, colour]
  );
  if (!picks.length) return null;
  return (
    <section className="section st-look">
      <div className="section-heading">
        <h2>Complete the look</h2>
        <span>Pieces whose colours work with {colour || product.colors?.[0]}, picked by colour harmony.</span>
      </div>
      <div className="st-look-grid">
        {picks.map((p) => (
          <Link key={p.product.id} to={`/product/${p.product.id}`} className="st-look-card">
            <img src={p.product.image} alt={p.product.name} />
            <div>
              <b>{p.product.name}</b>
              <span className="st-chip"><i style={{ background: colourHex(p.colour) }} />{p.colour}</span>
              <small>{p.kind} · {p.match}% match</small>
              <em>{money(p.product.price)}</em>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
