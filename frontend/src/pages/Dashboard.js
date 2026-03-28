import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../apiClient";
import { isSupabaseConfigured, supabaseConfigError } from "supabaseClient";
import "../styles/dashboard.css";

const toISTDate = (value) => {
  if (!value) return null;
  const s = String(value);
  // If Supabase returns a timestamp WITHOUT timezone info, treat it as UTC to avoid local-time drift.
  const hasTzInfo = /([zZ]|[+-]\d{2}:\d{2})$/.test(s);
  return new Date(hasTzInfo ? s : `${s}Z`);
};

function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [menuCount, setMenuCount] = useState(0);
  const [restaurantCount, setRestaurantCount] = useState(0);
  const [revenue, setRevenue] = useState(0);
  const [filterDate, setFilterDate] = useState("");
  const [supabaseError, setSupabaseError] = useState("");
  const navigate = useNavigate();

  const loadDashboard = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setSupabaseError(supabaseConfigError);
      setOrders([]);
      setMenuCount(0);
      setRestaurantCount(0);
      setRevenue(0);
      return;
    }

    try {
      setSupabaseError("");
      const orderData = await api.getOrders(null, filterDate || null);
      const [menuCount, restaurantCount] = await Promise.all([
        api.getMenuItemsCount(),
        api.getRestaurantsCount(),
      ]);

      const sortedOrders =
        (orderData || []).slice().sort((a, b) => {
          const aDate = a?.created_at ? toISTDate(a.created_at) : null;
          const bDate = b?.created_at ? toISTDate(b.created_at) : null;

          const aTime = aDate ? aDate.getTime() : 0;
          const bTime = bDate ? bDate.getTime() : 0;

          return bTime - aTime;
        });

      setOrders(sortedOrders);
      setMenuCount(menuCount || 0);
      setRestaurantCount(restaurantCount || 0);

      const totalRevenue =
        orderData
          ?.filter((order) => String(order.payment_status || "").toLowerCase() === "paid")
          .reduce((sum, order) => {
            const total =
              order.total ??
              order.total_price ??
              order.totalAmount ??
              order.total_amount ??
              0;
            return sum + (Number(total) || 0);
          }, 0) ?? 0;

      setRevenue(totalRevenue);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      setOrders([]);
      setMenuCount(0);
      setRestaurantCount(0);
      setRevenue(0);
    }
  }, [filterDate]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);
 
   const clearFilters = () => { 
     setFilterDate(""); 
   }; 
 
   return ( 
     <div className="dashboard-container"> 
       <h2 className="page-title">Restaurant Dashboard</h2> 
      {supabaseError && <p style={{ color: "#b00020" }}>{supabaseError}</p>}
 
       <div className="filters"> 
         <label> 
           Date:{" "} 
           <input 
             type="date" 
             value={filterDate} 
             onChange={(e) => setFilterDate(e.target.value)} 
           /> 
         </label> 
 
         <button className="btn btn-ghost" onClick={clearFilters}>Clear</button> 
       </div> 
 
       <div className="stats-grid"> 
         <div className="stat-card"> 
           <h3>Total Restaurants</h3> 
           <p className="stat-number">{restaurantCount}</p> 
         </div> 
 
         <div className="stat-card"> 
           <h3>Total Orders</h3> 
           <p className="stat-number">{orders.length}</p> 
         </div> 
 
         <div className="stat-card"> 
           <h3>Menu Items</h3> 
           <p className="stat-number">{menuCount}</p> 
         </div> 
 
         <div className="stat-card"> 
           <h3>Total Revenue</h3> 
           <p className="stat-number">₹{revenue}</p> 
         </div> 
       </div> 
 
       <div className="recent-orders"> 
         <h3>Recent Orders</h3> 
 
         {orders.slice(0, 5).map((order) => { 
           const created = order.created_at ? toISTDate(order.created_at) : null; 
 
           const dateStr = created 
             ? created.toLocaleDateString("en-IN", { 
                 timeZone: "Asia/Kolkata", 
               }) 
             : "Unknown date"; 
 
           const timeStr = created 
             ? created.toLocaleTimeString("en-IN", { 
                 timeZone: "Asia/Kolkata", 
                 hour: "2-digit", 
                 minute: "2-digit", 
               }) 
             : ""; 
 
           return ( 
             <button 
               type="button" 
               key={order.id} 
               className="order-row order-row-btn" 
               onClick={() => { 
                 const restaurantId = order.restaurant_id; 
                 const qs = new URLSearchParams({ 
                   ...(restaurantId ? { restaurantId: String(restaurantId) } : {}), 
                   orderId: String(order.id), 
                 }).toString(); 
 
                 navigate(`/orders?${qs}`); 
               }} 
               title="Open in Orders" 
             > 
               <span>Order #{order.id}</span> 
 
              <span className="muted" style={{ fontSize: "12px" }}>
                {dateStr} {timeStr && `• ${timeStr}`}
              </span>

              <span className="order-status">
                {order.status || "Unknown status"}
                {" • "}
                {order.payment_status === "paid" && "Payment: Paid"}
                {order.payment_status === "pending" && "Payment: Pending"}
                {order.payment_status === "failed" && "Payment: Failed"}
                {order.payment_status === "cod" && "Payment: Cash on Delivery"}
                {order.payment_status === "refund" && "Payment: Refund"}
                {!order.payment_status && "Payment: Unknown"}
              </span>
             </button> 
           ); 
         })} 
       </div> 
     </div> 
   ); 
 } 
 
 export default Dashboard;