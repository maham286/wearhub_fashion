import { useMemo, useState } from "react";
import { getCustomers, money } from "../../data/store";

export default function ManageCustomersPage() {
  const [q, setQ] = useState("");
  const customers = useMemo(() => getCustomers(), []);
  const shown = customers.filter((c) => (c.name + c.email + c.phone).toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <div className="ad-title"><h1>Customers</h1><p className="ad-muted">{customers.length} registered customers</p></div>
      <div className="ad-filters"><input placeholder="Search customers..." value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="ad-card ad-scroll">
        <table className="ad-table">
          <thead><tr><th>Customer</th><th>Phone</th><th>City</th><th>Joined</th><th>Orders</th><th>Spent</th></tr></thead>
          <tbody>
            {shown.map((c) => (
              <tr key={c.id}>
                <td><b>{c.name}</b><small>{c.email}</small></td>
                <td>{c.phone || "—"}</td>
                <td>{c.city || "—"}</td>
                <td>{new Date(c.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td>
                <td>{c.orderCount}</td>
                <td>{money(c.spent)}</td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan={6} className="ad-empty">No customers found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
