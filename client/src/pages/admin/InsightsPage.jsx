import { useMemo, useState } from "react";
import { getAllReviews, getCustomers, getOrders, getProducts, money } from "../../data/store";
import { dailySeries, forecast, stockForecast } from "../../ai/forecast";
import { buildRFM, segmentCustomers } from "../../ai/segmentation";
import { ASPECTS, MODEL_INFO, analyseReview, summarise, topTerms } from "../../ai/sentiment";

const fmtDay = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });

function ForecastChart({ history, points, metric }) {
  const W = 720, H = 250, pad = { l: 46, r: 12, t: 14, b: 26 };
  const all = [...history.map((p) => p.value), ...points.map((p) => p.high)];
  const max = Math.max(...all, 1) * 1.08;
  const n = history.length + points.length;
  const x = (i) => pad.l + (i / (n - 1)) * (W - pad.l - pad.r);
  const y = (v) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const hist = history.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const off = history.length;
  const fc = [{ value: history[history.length - 1].value }, ...points].map((p, i) => `${i ? "L" : "M"}${x(off - 1 + i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const band = [
    ...points.map((p, i) => `${x(off + i).toFixed(1)},${y(p.high).toFixed(1)}`),
    ...[...points].reverse().map((p, i) => `${x(off + points.length - 1 - i).toFixed(1)},${y(p.low).toFixed(1)}`),
  ].join(" ");
  const ticks = [0, 0.5, 1].map((t) => t * max);
  const label = (v) => (metric === "revenue" ? (v >= 1000 ? `${Math.round(v / 1000)}k` : Math.round(v)) : Math.round(v));
  return (
    <svg className="ad-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Sales history and 7-day forecast">
      {ticks.map((t) => (
        <g key={t}><line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#ece7df" /><text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#8a8378">{label(t)}</text></g>
      ))}
      <line x1={x(off - 1)} x2={x(off - 1)} y1={pad.t} y2={H - pad.b} stroke="#cfc8bd" strokeDasharray="3 3" />
      <text x={x(off - 1) + 6} y={pad.t + 10} fontSize="11" fill="#8a8378">today</text>
      <polygon points={band} fill="#8a7461" opacity=".18" />
      <path d={hist} fill="none" stroke="#29241f" strokeWidth="1.8" />
      <path d={fc} fill="none" stroke="#8a7461" strokeWidth="2" strokeDasharray="5 4" />
      {[0, Math.floor(off / 2), off - 1, off + points.length - 1].map((i) => {
        const d = i < off ? history[i].date : points[i - off].date;
        return <text key={i} x={x(i)} y={H - 6} textAnchor={i === n - 1 ? "end" : i === 0 ? "start" : "middle"} fontSize="11" fill="#8a8378">{fmtDay(d)}</text>;
      })}
    </svg>
  );
}

export default function InsightsPage() {
  const [metric, setMetric] = useState("revenue");
  const [segFilter, setSegFilter] = useState("all");

  const data = useMemo(() => {
    const orders = getOrders(), products = getProducts(), customers = getCustomers(), reviews = getAllReviews();
    const series = dailySeries(orders, { days: 60, metric });
    const fc = forecast(series, 7);
    const last7 = series.slice(-7).reduce((s, p) => s + p.value, 0);
    const next7 = fc.points.reduce((s, p) => s + p.value, 0);
    const stock = stockForecast(products, orders);
    const seg = segmentCustomers(buildRFM(customers, orders));
    const names = Object.fromEntries(products.map((p) => [p.id, p.name]));
    const enriched = reviews.map((r) => ({ ...r, sentiment: r.sentiment || analyseReview(r) }));
    const sum = summarise(enriched);
    return {
      series, fc, last7, next7, stock, seg, sum, names,
      praise: topTerms(enriched, "positive"), complaints: topTerms(enriched, "negative"),
      negatives: enriched.filter((r) => r.sentiment.label === "negative").slice(0, 4),
    };
  }, [metric]);

  const { fc, seg, sum } = data;
  const delta = data.last7 ? ((data.next7 - data.last7) / data.last7) * 100 : 0;
  const fmt = (v) => (metric === "revenue" ? money(Math.round(v)) : Math.round(v));
  const members = seg.segments.flatMap((s) => s.members.map((m) => ({ ...m, seg: s }))).filter((m) => segFilter === "all" || m.seg.key === segFilter).slice(0, 8);
  const pct = (n) => (sum.total ? Math.round((n / sum.total) * 100) : 0);

  return (
    <div>
      <div className="ad-title"><h1>Insights</h1><p className="ad-muted">Forecasts, customer segments and review sentiment, calculated from your own orders and reviews.</p></div>

      <div className="ad-card">
        <div className="ad-card-head">
          <h3>Sales forecast, next 7 days</h3>
          <div className="ad-tabs" style={{ margin: 0 }}>
            {["revenue", "orders"].map((m) => <button key={m} className={metric === m ? "on" : ""} onClick={() => setMetric(m)}>{m}</button>)}
          </div>
        </div>
        <ForecastChart history={data.series.slice(-42)} points={fc.points} metric={metric} />
        <div className="ad-kpis">
          <div><small>Forecast, next 7 days</small><b>{fmt(data.next7)}</b><span className={delta >= 0 ? "up" : "down"}>{delta >= 0 ? "+" : ""}{delta.toFixed(0)}% vs last 7 days</span></div>
          <div><small>Model chosen</small><b>{fc.model}</b><span>lowest error on a 7-day hold-out</span></div>
          <div><small>Backtest accuracy</small><b>{fc.weekError != null ? `${((1 - Math.min(1, fc.weekError)) * 100).toFixed(0)}% on the week` : "n/a"}</b><span>{fc.wape != null ? `day-level error ${(fc.wape * 100).toFixed(0)}% (WAPE)` : "not enough history"}</span></div>
        </div>
      </div>

      <div className="ad-card" style={{ marginTop: 16 }}>
        <div className="ad-card-head"><h3>Stock-out risk</h3><span className="ad-muted">based on the last 21 days of sales</span></div>
        <div className="ad-scroll" style={{ padding: 0 }}>
          <table className="ad-table">
            <thead><tr><th>Product</th><th>Sold / day</th><th>In stock</th><th>Runs out in</th><th className="r">Suggested reorder</th></tr></thead>
            <tbody>
              {data.stock.slice(0, 8).map((r) => (
                <tr key={r.product.id}>
                  <td><b>{r.product.name}</b><small>{r.product.category}</small></td>
                  <td>{r.rate.toFixed(2)}</td>
                  <td>{r.stock}</td>
                  <td><span className={`ad-badge ad-risk-${r.status}`}>{r.status === "out" ? "out of stock" : r.daysLeft === Infinity ? "no recent sales" : `${Math.round(r.daysLeft)} days`}</span></td>
                  <td className="r">{r.reorder > 0 ? `${r.reorder} units` : "none needed"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="ad-card" style={{ marginTop: 16 }}>
        <div className="ad-card-head"><h3>Customer segments</h3><span className="ad-muted">RFM scores grouped with k-means</span></div>
        {seg.segments.length === 0 ? <p className="ad-muted">{seg.note}</p> : (
          <>
            <div className="ad-segs">
              {seg.segments.map((s) => (
                <button key={s.key} className={`ad-seg ${segFilter === s.key ? "on" : ""}`} style={{ "--c": s.colour }} onClick={() => setSegFilter(segFilter === s.key ? "all" : s.key)}>
                  <span>{s.name}</span><b>{s.count}</b>
                  <small>{money(s.avgSpend)} avg spend · {s.avgOrders.toFixed(1)} orders · last order {s.avgRecency}d ago</small>
                  <em>{s.action}</em>
                </button>
              ))}
            </div>
            <table className="ad-table" style={{ marginTop: 12 }}>
              <thead><tr><th>Customer</th><th>Segment</th><th>Orders</th><th>Last order</th><th className="r">Spent</th></tr></thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.customer.id}>
                    <td><b>{m.customer.name}</b><small>{m.customer.city}</small></td>
                    <td><span className="ad-dot" style={{ background: m.seg.colour }} />{m.seg.name}</td>
                    <td>{m.orders}</td><td>{m.recency}d ago</td><td className="r">{money(m.monetary)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {seg.idle.length > 0 && <p className="ad-muted" style={{ marginTop: 10 }}>{seg.idle.length} registered customers have not ordered yet.</p>}
          </>
        )}
      </div>

      <div className="ad-card" style={{ marginTop: 16 }}>
        <div className="ad-card-head"><h3>Customer voice</h3><span className="ad-muted">{sum.total} reviews · avg {sum.avgRating.toFixed(1)}★ · classifier trained on {MODEL_INFO.documents} labelled English and Roman Urdu reviews</span></div>
        {sum.total === 0 ? <p className="ad-muted">No reviews yet.</p> : (
          <>
            <div className="ad-sentbar" role="img" aria-label={`${pct(sum.labels.positive)}% positive, ${pct(sum.labels.neutral)}% neutral, ${pct(sum.labels.negative)}% negative`}>
              <i className="pos" style={{ width: `${pct(sum.labels.positive)}%` }}>{pct(sum.labels.positive)}% positive</i>
              <i className="neu" style={{ width: `${pct(sum.labels.neutral)}%` }} />
              <i className="neg" style={{ width: `${pct(sum.labels.negative)}%` }} />
            </div>
            <div className="ad-two" style={{ marginTop: 16 }}>
              <div>
                <h4 className="ad-sub">What they talk about</h4>
                {Object.keys(ASPECTS).map((a) => {
                  const v = sum.aspects[a], t = v.positive + v.neutral + v.negative;
                  return (
                    <div className="ad-aspect" key={a}>
                      <span>{a}</span>
                      <div>{t ? <><i className="pos" style={{ width: `${(v.positive / t) * 100}%` }} /><i className="neu" style={{ width: `${(v.neutral / t) * 100}%` }} /><i className="neg" style={{ width: `${(v.negative / t) * 100}%` }} /></> : null}</div>
                      <small>{t} mentions</small>
                    </div>
                  );
                })}
              </div>
              <div>
                <h4 className="ad-sub">Words that stand out</h4>
                <p className="ad-muted">Praised: {data.praise.map((t) => t.word).join(", ") || "not enough data"}</p>
                <p className="ad-muted" style={{ marginTop: 6 }}>Complaints: {data.complaints.map((t) => t.word).join(", ") || "not enough data"}</p>
                <h4 className="ad-sub" style={{ marginTop: 16 }}>Latest negative reviews</h4>
                {data.negatives.length === 0 ? <p className="ad-muted">None. Nice.</p> : data.negatives.map((r) => (
                  <p className="ad-quote" key={r.id}><b>{data.names[r.productId] || "Product"}</b> · {r.rating}★<br />{r.text}</p>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
