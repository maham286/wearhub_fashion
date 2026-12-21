import { Link } from "react-router-dom";

const TOOLS = [
  { to: "/studio/colour", title: "Colour match", body: "Upload a selfie. We read your skin undertone, name your colour season and rank the collection by how well each shade suits you." },
  { to: "/studio/size", title: "Size and fabric", body: "Get your size for men, women or kids, see how a garment sits on a figure built from your measurements, and work out how many metres an unstitched suit needs." },
  { to: "/studio/snap", title: "Snap and match", body: "Found an outfit you like somewhere else? Upload the photo and we find the closest colours and tones in our collection." },
];

export default function StudioPage() {
  return (
    <div className="pg-wrap">
      <div className="pg-head st-head">
        <h1>WearHub Studio</h1>
        <p className="pg-sub">Three tools that help you choose the right colour, the right size and the right piece. Your photos are analysed in your browser and are never uploaded.</p>
      </div>

      <div className="st-tools">
        {TOOLS.map((t) => (
          <Link to={t.to} key={t.to} className="st-tool">
            <h2>{t.title}</h2>
            <p>{t.body}</p>
            <span>Open tool</span>
          </Link>
        ))}
      </div>

      <p className="st-note st-foot">Prefer to just ask? WearBot, the chat button at the bottom right, understands English and Roman Urdu: "kala kurta 5000 se kam".</p>
    </div>
  );
}
