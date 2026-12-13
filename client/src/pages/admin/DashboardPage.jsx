import React from "react";

const SAMPLE_ORDERS = [
  { id: "ORD-1042", customer: "Ayesha Khan", total: 6490, status: "Pending", date: "2026-12-13" },
  { id: "ORD-1041", customer: "Bilal Ahmed", total: 4200, status: "Shipped", date: "2026-12-12" },
  { id: "ORD-1040", customer: "Zainab Raza", total: 8950, status: "Delivered", date: "2026-12-11" },
];

const statusBadge = (status) => {
  const map = {
    Pending: "bg-yellow-100 text-yellow-800",
    Processing: "bg-blue-100 text-blue-800",
    Shipped: "bg-purple-100 text-purple-800",
    Delivered: "bg-green-100 text-green-800",
    Cancelled: "bg-red-100 text-red-800",
  };
  return map[status] || "bg-gray-100 text-gray-800";
};

const DashboardPage = ({
  totalRevenue = 148500,
  totalOrders = 38,
  totalProducts = 24,
  lowStockCount = 3,
  recentOrders = SAMPLE_ORDERS,
}) => {
  const stats = [
    { title: "Total Revenue", value: `PKR ${totalRevenue.toLocaleString()}` },
    { title: "Total Orders", value: totalOrders },
    { title: "Active Products", value: totalProducts },
    { title: "Low Stock Items", value: lowStockCount },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((card) => (
          <div key={card.title} className="bg-white p-5 rounded-xl border shadow-sm">
            <p className="text-xs font-medium text-gray-500 uppercase">{card.title}</p>
            <p className="text-2xl font-bold mt-2">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <h3 className="font-semibold text-base">Recent Orders</h3>
          <span className="text-xs text-gray-500">Latest activity</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
              <tr>
                <th className="px-6 py-3">Order ID</th>
                <th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Total</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium">{order.id}</td>
                  <td className="px-6 py-4">{order.customer}</td>
                  <td className="px-6 py-4 text-gray-500">{order.date}</td>
                  <td className="px-6 py-4 font-medium">PKR {order.total.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusBadge(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;