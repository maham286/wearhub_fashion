import React, { useState } from "react";

const AdminLayout = ({ children, activeTab = "dashboard", onSelectTab, onLogout }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "products", label: "Manage Products", icon: "👕" },
    { id: "orders", label: "Manage Orders", icon: "📦" },
  ];

  return (
    <div className="min-h-screen flex bg-gray-100 text-gray-900">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-64" : "w-20"
        } bg-zinc-900 text-white transition-all duration-200 flex flex-col justify-between p-4`}
      >
        <div>
          <div className="flex items-center justify-between mb-8">
            {sidebarOpen && (
              <div>
                <h1 className="text-xl font-bold tracking-wide">WEARHUB</h1>
                <p className="text-xs text-zinc-400">Admin Panel</p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded bg-zinc-800 hover:bg-zinc-700 text-sm"
              title="Toggle Sidebar"
            >
              {sidebarOpen ? "◀" : "▶"}
            </button>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab?.(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm font-medium transition ${
                    isActive
                      ? "bg-white text-zinc-900"
                      : "text-zinc-300 hover:bg-zinc-800 hover:text-white"
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  {sidebarOpen && <span>{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-zinc-800 space-y-2">
          <a
            href="/"
            className="block w-full text-center px-3 py-2 rounded-lg text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
          >
            {sidebarOpen ? "← Back to Store" : "Store"}
          </a>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="w-full px-3 py-2 rounded-lg text-xs bg-red-600/20 hover:bg-red-600/30 text-red-300"
            >
              {sidebarOpen ? "Logout" : "⎋"}
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold capitalize">{activeTab}</h2>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">Admin</span>
            <div className="w-8 h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-bold">
              WH
            </div>
          </div>
        </header>

        <main className="p-6 flex-1">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;