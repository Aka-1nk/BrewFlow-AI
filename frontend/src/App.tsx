
import { useState } from "react";
import {
  LayoutDashboard,
  Package,
  ArrowLeftRight,
  Bot,
  Settings,
  CircleHelp,
  Beer,
} from "lucide-react";

import Dashboard from "./pages/Dashboard";
import Inventory from "./pages/Inventory";
import StockMovements from "./pages/StockMovements";
import Assistant from "./pages/Assistant";
import "./App.css";

type Page = "dashboard" | "inventory" | "movements" | "assistant";

function App() {
  const [activePage, setActivePage] = useState<Page>("dashboard");

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Beer size={23} />
          </div>
          <div>
            <h2>BrewFlow</h2>
            <span>AI INVENTORY SYSTEM</span>
          </div>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>

          <nav className="sidebar-nav">
            <button
              className={`nav-item ${activePage === "dashboard" ? "active" : ""}`}
              onClick={() => setActivePage("dashboard")}
            >
              <LayoutDashboard size={19} />
              <span>Dashboard</span>
            </button>

            <button
              className={`nav-item ${activePage === "inventory" ? "active" : ""}`}
              onClick={() => setActivePage("inventory")}
            >
              <Package size={19} />
              <span>Inventory</span>
            </button>

            <button
              className={`nav-item ${activePage === "movements" ? "active" : ""}`}
              onClick={() => setActivePage("movements")}
            >
              <ArrowLeftRight size={19} />
              <span>Stock Movements</span>
            </button>

            <button
              className={`nav-item ${activePage === "assistant" ? "active" : ""}`}
              onClick={() => setActivePage("assistant")}
            >
              <Bot size={19} />
              <span>AI Assistant</span>
            </button>
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-nav">
            <div className="nav-item">
              <CircleHelp size={19} />
              <span>Help & Support</span>
            </div>

            <div className="nav-item">
              <Settings size={19} />
              <span>Settings</span>
            </div>
          </div>

          <div className="profile">
            <div className="profile-avatar">B</div>
            <div>
              <strong>BrewFlow Admin</strong>
              <span>Inventory Manager</span>
            </div>
          </div>
        </div>
      </aside>

      <div className="main-area">
        {activePage === "dashboard" && <Dashboard />}
        {activePage === "inventory" && <Inventory />}
        {activePage === "movements" && <StockMovements />}
        {activePage === "assistant" && <Assistant />}
      </div>
    </div>
  );
}

export default App;
