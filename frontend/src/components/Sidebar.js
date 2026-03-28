import { useState, useEffect, useCallback } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  UtensilsCrossed,
  ClipboardList,
  Settings,
  Tag,
} from "lucide-react";
import { supabase } from "supabaseClient";
import { getNewOrdersCount } from "logic/orderLogic";
import "../styles/sidebar.css";

function Sidebar() {
  const [newOrdersCount, setNewOrdersCount] = useState(0);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const fetchNewOrdersCount = useCallback(async () => {
    if (!supabase) {
      setNewOrdersCount(0);
      return;
    }

    try {
      const count = await getNewOrdersCount();
      setNewOrdersCount(Number(count) || 0);
    } catch (err) {
      console.error("Failed to fetch new orders count:", err);
      setNewOrdersCount(0);
    }
  }, []);

  useEffect(() => {
    fetchNewOrdersCount();
  }, [fetchNewOrdersCount]);

  useEffect(() => {
    if (!supabase) return;

    const channel = supabase
      .channel("sidebar-orders-count")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        fetchNewOrdersCount,
      )
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, [fetchNewOrdersCount]);

  const closeMobile = () => setIsMobileOpen(false);

  return (
    <>
      {/* Mobile menu button */}
      <button
        type="button"
        className="sidebar-toggle"
        onClick={() => setIsMobileOpen(true)}
      >
        ☰
      </button>

      {/* Backdrop for mobile drawer */}
      {isMobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}

      <div className={`sidebar ${isMobileOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <img
              src={`${process.env.PUBLIC_URL}/sidebar-logo.png`}
              alt=""
            />
          </div>
          <div>
            <div className="sidebar-title">Restaurant Admin</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={closeMobile}
          >
            <LayoutDashboard size={18} /> <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/onboarding"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={closeMobile}
          >
            <Settings size={18} /> <span>Onboarding</span>
          </NavLink>

          <NavLink
            to="/menu"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={closeMobile}
          >
            <UtensilsCrossed size={18} /> <span>Menu</span>
          </NavLink>

          <NavLink
            to="/orders"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={closeMobile}
          >
            <ClipboardList size={18} /> <span>Orders</span>
            {newOrdersCount > 0 && (
              <span className="sidebar-orders-badge">{newOrdersCount}</span>
            )}
          </NavLink>

          <NavLink
            to="/offers"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={closeMobile}
          >
            <Tag size={18} /> <span>Offers</span>
          </NavLink>
        </nav>
      </div>
    </>
  );
}

export default Sidebar;