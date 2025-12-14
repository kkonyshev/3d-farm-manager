
import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Printer, Package, Layers, Zap, BarChart3, FolderOpen, LogOut, User } from "lucide-react";
import { base44 } from "@/api/base44Client";

const navItems = [
  { name: "Projects", icon: FolderOpen, page: "Projects" },
  { name: "Printers", icon: Printer, page: "Printers" },
  { name: "Materials", icon: Layers, page: "Materials" },
  { name: "Stock", icon: Package, page: "Stock" },
  { name: "Electricity", icon: Zap, page: "ElectricityCosts" },
  { name: "Analytics", icon: BarChart3, page: "Analytics" },
  { name: "Account", icon: User, page: "Account" },
];

export default function Layout({ children, currentPageName }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex-shrink-0 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-900">3D Print Manager</h1>
        </div>
        <nav className="p-4 space-y-1 flex-1">
          {navItems.map((item) => {
            const isActive = currentPageName === item.page;
            return (
              <Link
                key={item.page}
                to={createPageUrl(item.page)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <item.icon className={`h-5 w-5 ${isActive ? "text-indigo-600" : ""}`} />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={() => base44.auth.logout()}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors w-full"
          >
            <LogOut className="h-5 w-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
