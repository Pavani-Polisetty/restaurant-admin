import { useCallback, useEffect, useMemo, useState } from "react"; 
 import { useSearchParams } from "react-router-dom"; 
import { supabase, supabaseConfigError } from "supabaseClient";
import { getOrders } from "logic/orderLogic"; 
 import "../styles/orders.css"; 
 
 function Orders() { 
 
   const toISTDate = (value) => { 
     if (!value) return null; 
     const s = String(value); 
     // If Supabase returns a timestamp WITHOUT timezone info, treat it as UTC to avoid local-time drift. 
     const hasTzInfo = /([zZ]|[+-]\d{2}:\d{2})$/.test(s); 
     return new Date(hasTzInfo ? s : `${s}Z`); 
   }; 
 
   const formatIST = (value) => { 
     const d = toISTDate(value); 
     if (!d || Number.isNaN(d.getTime())) return ""; 
 
     return new Intl.DateTimeFormat("en-IN", { 
       timeZone: "Asia/Kolkata", 
       year: "numeric", 
       month: "2-digit", 
       day: "2-digit", 
       hour: "2-digit", 
       minute: "2-digit", 
       hour12: true, 
     }).format(d); 
   }; 
 
  const [orders, setOrders] = useState([]); 
  const [allNewOrders, setAllNewOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
   const [restaurants, setRestaurants] = useState([]); 
   const [selectedRestaurantId, setSelectedRestaurantId] = useState(""); 
   const [focusedOrderId, setFocusedOrderId] = useState(null); 
   const [searchParams, setSearchParams] = useSearchParams(); 
 
   const [showModal, setShowModal] = useState(false); 
   const [selectedOrderId, setSelectedOrderId] = useState(null); 
   const [actionType, setActionType] = useState(null); 
   const [preparationTime, setPreparationTime] = useState(""); 
 
   // LOAD RESTAURANTS 
 
   const loadRestaurants = async () => { 
    if (!supabase) {
      setLoadError(
        "Supabase is not configured (missing REACT_APP_SUPABASE_URL / REACT_APP_SUPABASE_ANON_KEY).",
      );
      setRestaurants([]);
      return;
    }
 
     const { data,error } = await supabase 
     .from("restaurants") 
     .select("id,name") 
     .order("name",{ascending:true}); 
 
     if(error){ 
       console.log(error); 
       return; 
     } 
 
    setRestaurants(data || []); 

   };
 
   // FETCH ORDERS 
 
 const fetchOrders = useCallback(async (restaurantId) => {
   setLoading(true);
   setLoadError("");

   try {
     const data = await getOrders(restaurantId || null);
     setOrders(data || []);
   } catch (error) {
     console.error("Error fetching orders:", error);
     setOrders([]);
     setLoadError(error?.message || "Failed to load orders");
   } finally {
     setLoading(false);
   }
 }, []);

 const fetchAllNewOrders = useCallback(async () => {
  if (!supabase) {
    setLoadError(supabaseConfigError);
    setAllNewOrders([]);
    return;
  }

   try {
     const data = await getOrders(null);
     const pending = (data || []).filter(
       (o) => (o.status || "").toLowerCase() === "pending"
     );
     pending.sort(
       (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
     );
     setAllNewOrders(pending);
   } catch (e) {
     console.error("Error fetching all new orders:", e);
     setAllNewOrders([]);
   }
 }, []); 
 
   const selectedRestaurantName = useMemo(() => { 
     return restaurants.find((r) => String(r.id) === String(selectedRestaurantId)) 
       ?.name; 
   }, [restaurants, selectedRestaurantId]); 
 
   const counts = useMemo(() => { 
     const normalize = (s) => (s ? String(s).toLowerCase() : "pending"); 
     const ds = (o) => (o.delivery_status ? String(o.delivery_status).toLowerCase() : ""); 
     const newCount = orders.filter((o) => normalize(o.status) === "pending").length; 
     const cookingCount = orders.filter((o) => normalize(o.status) === "preparing").length; 
     const deliveredCount = orders.filter((o) => 
       ds(o) === "delivered" || normalize(o.status) === "delivered"
     ).length; 
     const outForDeliveryCount = orders.filter((o) => 
       ["out_for_delivery", "picked_up", "pickedup"].includes(ds(o))
     ).length; 
     const readyCount = orders.filter((o) => {
       const s = normalize(o.status);
       const d = ds(o);
       if (s === "delivered" || d === "delivered") return false;
       if (["out_for_delivery", "picked_up", "pickedup"].includes(d)) return false;
       return s === "ready";
     }).length; 
     return { newCount, cookingCount, readyCount, outForDeliveryCount, deliveredCount }; 
   }, [orders]);

   // Sort orders: new, cooking, ready, out_for_delivery, delivered; newest first within group
   const sortedOrders = useMemo(() => {
     const list = [...orders];
     const ds = (o) => (o.delivery_status ? String(o.delivery_status).toLowerCase() : "");
     const rank = (o) => {
       const s = (o.status || "").toLowerCase();
       const d = ds(o);
       if (s === "pending") return 0;
       if (s === "preparing") return 1;
       if (s === "ready" && !["out_for_delivery", "picked_up", "pickedup", "delivered"].includes(d)) return 2;
       if (s === "ready" && ["out_for_delivery", "picked_up", "pickedup"].includes(d)) return 3;
       if (s === "ready" && d === "delivered") return 4;
       return 5;
     };
     list.sort((a, b) => {
       const r = rank(a) - rank(b);
       if (r !== 0) return r;
       return new Date(b.created_at || 0) - new Date(a.created_at || 0);
     });
     return list;
   }, [orders]); 
 
   // MODAL 
 
   const openModal = (id,type)=>{ 
     setSelectedOrderId(id); 
     setActionType(type); 
     setPreparationTime(""); 
     setShowModal(true); 
   }; 
 
   const closeModal = ()=>{ 
     setShowModal(false); 
     setSelectedOrderId(null); 
     setActionType(null); 
   }; 
 
   // ACCEPT ORDER 
 
   const handleAcceptOrder = async ()=>{ 
 
     if(!preparationTime || preparationTime<=0){ 
       alert("Enter valid preparation time"); 
       return; 
     } 
 
     const { error } = await supabase 
     .from("orders") 
     .update({ 
       status:"preparing", 
       prep_time:Number(preparationTime) 
     }) 
     .eq("id",selectedOrderId); 
 
     if(error){ 
       alert(error.message); 
       return; 
     } 
 
     fetchOrders(selectedRestaurantId); 
     closeModal(); 
 
   }; 
 
   // REJECT ORDER 
  const handleRejectOrder = async () => {
    // First fetch payment_status to decide whether to mark as refund
    const { data, error: fetchError } = await supabase
      .from("orders")
      .select("payment_status")
      .eq("id", selectedOrderId)
      .single();

    if (fetchError) {
      alert(fetchError.message);
      return;
    }

    const currentPaymentStatus = String(data?.payment_status || "").toLowerCase();

    const updateData =
      currentPaymentStatus === "paid"
        ? { status: "rejected", payment_status: "refund" }
        : { status: "rejected" };

    const { error } = await supabase
      .from("orders")
      .update(updateData)
      .eq("id", selectedOrderId);

    if (error) {
      alert(error.message);
      return;
    }

    fetchOrders(selectedRestaurantId);
    closeModal();
  };
 
   // MARK READY 
 
   const handleMarkReady = async(id)=>{ 
 
     const { error } = await supabase 
     .from("orders") 
     .update({ 
       status:"ready", 
       delivery_status:"waiting_for_pickup" 
     }) 
     .eq("id",id); 
 
     if(error){ 
       alert(error.message); 
       return; 
     } 
 
     fetchOrders(selectedRestaurantId);

   };

   // Normalize payment_status from Supabase for display (supports snake_case and camelCase)
   const getPaymentStatus = (order) => {
     const s = order?.payment_status ?? order?.paymentStatus ?? "";
     return typeof s === "string" ? s.trim().toLowerCase() : "";
   };

   const getPaymentStatusLabel = (status) => {
     const labels = {
       pending: "⏳ Pending",
       paid: "✅ Paid",
       cod: "💵 Cash on Delivery",
       failed: "❌ Failed",
       refund: "🔄 Refund",
     };
     return labels[status] || "Unknown";
   };

   useEffect(()=>{ 
     loadRestaurants(); 
   },[]);
 
   // If navigated from Dashboard (orderId/restaurantId in URL), preselect restaurant 
   useEffect(() => { 
     const restaurantIdParam = searchParams.get("restaurantId"); 
     if (!restaurantIdParam) return; 
 
     if (String(selectedRestaurantId) !== String(restaurantIdParam)) { 
       setSelectedRestaurantId(restaurantIdParam); 
     } 
   }, [searchParams, selectedRestaurantId]); 
 
   useEffect(() => {
     fetchAllNewOrders();
   }, [fetchAllNewOrders]);

   useEffect(()=>{ 
     if(selectedRestaurantId){ 
       fetchOrders(selectedRestaurantId); 
     } else {
       fetchOrders(null);
     }
   },[selectedRestaurantId, fetchOrders]); 
 
   // After orders load, scroll to the requested order and highlight it (URL param or View from All new orders)
   useEffect(() => {
     const orderIdParam = searchParams.get("orderId");
     const targetId = orderIdParam || focusedOrderId;
     if (!targetId) return;
     if (!orders || orders.length === 0) return;

     const exists = orders.some((o) => String(o.id) === String(targetId));
     if (!exists) return;

     const el = document.getElementById(`order-${targetId}`);
     if (el) {
       el.scrollIntoView({ behavior: "smooth", block: "start" });
       if (focusedOrderId) window.setTimeout(() => setFocusedOrderId(null), 1000);
     }

     if (orderIdParam) {
       window.setTimeout(() => {
         setSearchParams((prev) => {
           const next = new URLSearchParams(prev);
           next.delete("orderId");
           return next;
         }, { replace: true });
       }, 600);
     }
   }, [orders, searchParams, setSearchParams, focusedOrderId]);
 
   // Realtime updates: refetch all new orders on any order change; refetch main list when viewing All restaurants
   useEffect(() => {
    if (!supabase) return;

     const channelAll = supabase
       .channel("orders-all-new")
       .on(
         "postgres_changes",
         { event: "*", schema: "public", table: "orders" },
         () => {
           fetchAllNewOrders();
           if (!selectedRestaurantId) fetchOrders(null);
         }
       )
       .subscribe();

     return () => {
       supabase.removeChannel(channelAll);
     };
   }, [fetchAllNewOrders, fetchOrders, selectedRestaurantId]);

   useEffect(() => {
    if (!supabase) return;
     if (!selectedRestaurantId) return;

     const channel = supabase
       .channel(`orders-${selectedRestaurantId}`)
       .on(
         "postgres_changes",
         {
           event: "*",
           schema: "public",
           table: "orders",
           filter: `restaurant_id=eq.${selectedRestaurantId}`,
         },
         () => {
           fetchOrders(selectedRestaurantId);
         },
       )
       .subscribe();

     return () => {
       supabase.removeChannel(channel);
     };
   }, [selectedRestaurantId, fetchOrders]);
 
   return( 
 
     <div className="orders-container"> 
 
       <div className="orders-header"> 
         <h2 className="page-title">
           {selectedRestaurantId && selectedRestaurantName
             ? `${selectedRestaurantName} orders`
             : "All orders"}
         </h2> 
         <div className="muted" style={{marginTop: 2}}> 
           {selectedRestaurantId && selectedRestaurantName
             ? `Showing orders for ${selectedRestaurantName}`
             : "Showing orders from all restaurants"}
         </div> 
       </div> 

       {/* ALL NEW ORDERS (no restaurant filter) */} 
       {allNewOrders.length > 0 && (
         <div className="all-new-orders-section">
           <h3 className="all-new-orders-title">🆕 All new orders ({allNewOrders.length})</h3>
           <p className="muted" style={{ marginTop: 2, marginBottom: 12 }}>Pending orders from all restaurants</p>
           <div className="all-new-orders-list">
             {allNewOrders.map((order) => {
               const restName = restaurants.find((r) => String(r.id) === String(order.restaurant_id))?.name ?? "—";
               const customerName = order.customer_name || order.delivery_name || "";
               return (
                 <div key={order.id} className="all-new-order-card">
                   <div className="all-new-order-info">
                     <span className="all-new-order-restaurant">{restName}</span>
                     <span className="all-new-order-id">{String(order.id).slice(0, 8)}…</span>
                     {customerName && <span>{customerName}</span>}
                     {order.created_at && <span className="muted">{formatIST(order.created_at)}</span>}
                   </div>
                   <button
                     type="button"
                     className="btn btn-sm btn-ghost"
                     onClick={() => {
                       setSelectedRestaurantId(order.restaurant_id || "");
                       setFocusedOrderId(order.id);
                       setTimeout(() => {
                         const el = document.getElementById(`order-${order.id}`);
                         if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                       }, 300);
                     }}
                   >
                     View
                   </button>
                 </div>
               );
             })}
           </div>
         </div>
       )} 

       {/* ORDER COUNTERS */} 

       <div className="order-stats">
 
         <div className="order-badge new"> 
           🆕 New Orders: {counts.newCount} 
         </div> 
 
         <div className="order-badge cooking"> 
           🍳 Cooking: {counts.cookingCount} 
         </div> 
 
         <div className="order-badge ready"> 
           🍽 Ready: {counts.readyCount} 
         </div> 

         <div className="order-badge out-for-delivery"> 
           🚚 Out for Delivery: {counts.outForDeliveryCount} 
         </div> 

         <div className="order-badge delivered"> 
           ✅ Delivered: {counts.deliveredCount} 
         </div> 

       </div>
 
       {/* RESTAURANT SELECT */} 
 
       <div className="restaurant-select" style={{marginBottom:"16px"}}> 
 
         <label>Select Restaurant: </label> 
 
         <select 
         className="field" 
         value={selectedRestaurantId} 
         onChange={(e)=>setSelectedRestaurantId(e.target.value)} 
         > 
 
         <option value="">All restaurants</option> 
 
         {restaurants.map((r)=>( 
           <option key={r.id} value={r.id}> 
             {r.name} 
           </option> 
         ))} 
 
         </select> 
 
       </div> 
 
      {loading ? (
        <p>Loading orders…</p>
      ) : loadError ? (
        <p style={{ color: "#b00020" }}>{loadError}</p>
      ) : orders.length===0 ? ( 
 
         <p>No orders found</p> 
 
       ):( 
 
         <div className="orders-list"> 

           {sortedOrders.map((order)=>{
 
             const status = order.status ? order.status.toLowerCase() : "pending"; 
 
            const customerName = order.customer_name || order.delivery_name || ""; 
            const customerPhone = order.customer_phone || order.delivery_phone || ""; 

            const deliveryStatus = (order.delivery_status || "").toLowerCase();
            const showDeliveryPartner =
              deliveryStatus === "accepted" ||
              deliveryStatus === "picked_up" ||
              deliveryStatus === "pickedup" ||
              deliveryStatus === "delivered";

            const deliveryPartnerName =
              order.delivery_partner_name ||
              order.deliveryPartnerName ||
              order.rider_name ||
              order.riderName ||
              "";

            const deliveryPartnerPhone =
              order.delivery_partner_phone ||
              order.deliveryPartnerPhone ||
              order.rider_phone ||
              order.riderPhone ||
              "";
 
             const composedDeliveryAddress = [ 
               order.delivery_house, 
               order.delivery_street, 
               order.delivery_city, 
               order.delivery_state, 
               order.delivery_pincode, 
             ] 
               .filter(Boolean) 
               .join(", "); 
 
             const customerAddress = 
               order.customer_address || 
               order.address || 
               order.delivery_address || 
               order.deliveryAddress || 
               composedDeliveryAddress || 
               ""; 
 
             return( 
 
               <div 
                 className={`order-card ${focusedOrderId && String(focusedOrderId) === String(order.id) ? "order-card-focused" : ""}`} 
                 key={order.id} 
                 id={`order-${order.id}`} 
               > 
 
                 <div className="order-info"> 
 
                   <p><strong>Order ID:</strong> {order.id}</p> 
 
                   {customerName && ( 
                     <p><strong>Customer:</strong> {customerName}</p> 
                   )} 
 
                   {customerPhone && ( 
                     <p><strong>Phone:</strong> {customerPhone}</p> 
                   )} 
 
                  {customerAddress && ( 
                    <p><strong>Address:</strong> {customerAddress}</p> 
                  )} 

                  {showDeliveryPartner && deliveryPartnerName && (
                    <p>
                      <strong>Delivery Partner:</strong> {deliveryPartnerName}
                    </p>
                  )}

                  {showDeliveryPartner && deliveryPartnerPhone && (
                    <p>
                      <strong>Delivery Partner Phone:</strong> {deliveryPartnerPhone}
                    </p>
                  )}
 
                   <p> 
                     <strong>Status:</strong> 

                     <span className={(() => {
                       if (deliveryStatus === "delivered" || status === "delivered") return "status-delivered";
                       if (["out_for_delivery", "picked_up", "pickedup"].includes(deliveryStatus)) return "status-out_for_delivery";
                       if (status === "ready") return "status-ready";
                       return `status-${status}`;
                     })()}> 

                       {(deliveryStatus === "delivered" || status === "delivered") && " ✅ Delivered"} 
                       {!["delivered"].includes(deliveryStatus) && status !== "delivered" && ["out_for_delivery", "picked_up", "pickedup"].includes(deliveryStatus) && " 🚚 Out for Delivery"} 
                       {status === "pending" && " 🆕 New"} 
                       {status === "preparing" && " 🍳 Cooking"} 
                       {status === "ready" && !["delivered", "out_for_delivery", "picked_up", "pickedup"].includes(deliveryStatus) && " 🍽 Ready"} 
                       {status === "rejected" && " ❌ Rejected"} 
                       {status && status !== "pending" && status !== "preparing" && status !== "ready" && status !== "rejected" && status !== "delivered" && !["out_for_delivery", "picked_up", "pickedup", "delivered"].includes(deliveryStatus) && ` ${status}`}

                     </span> 

                   </p>
 
                   <p> 
                     <strong>Preparation Time:</strong>{" "} 
                     {order.prep_time ? `${order.prep_time} minutes` : "Not set"} 
                   </p> 
 
                   <p> 
                     <strong>Delivery Status:</strong>{" "} 
                     {order.delivery_status === "waiting_for_pickup" 
                       ? "Waiting for Pickup" 
                       : order.delivery_status || "Waiting"} 
                   </p> 

                  {(() => {
                    const total =
                      order.total ??
                      order.total_price ??
                      order.totalAmount ??
                      order.total_amount;

                    if (total === null || total === undefined || total === "")
                      return null;

                    return (
                      <p>
                        <strong>Total:</strong> ₹{total}
                      </p>
                    );
                  })()}
                  <p>
                    <strong>Payment Status:</strong>{" "}
                    <span className={`payment-status-display payment-${getPaymentStatus(order) || "unknown"}`}>
                      {getPaymentStatusLabel(getPaymentStatus(order))}
                    </span>
                  </p>
 
                   {order.created_at && ( 
 
                     <p> 
 
                       <strong>Date & Time (IST):</strong>{" "} 
 
                       {formatIST(order.created_at)} 
 
                     </p> 
 
                   )} 
 
                 </div> 
 
                 {/* ORDER ITEMS */} 
 
                 <div className="order-items"> 
 
                   <h4>Items</h4> 
 
                  {(order.order_items || order.items || [])?.map((item,index)=>( 
                     <div key={index} className="order-item"> 
 
                      <p>
                        <strong>
                          {item?.menu_items?.name ||
                            item?.menu_item?.name ||
                            item?.name ||
                            "Item"}
                        </strong>
                      </p> 
                       <p>Qty: {item.quantity}</p> 
                       <p>Price: ₹{item.price}</p> 
 
                     </div> 
                   ))} 
 
                 </div> 
 
                 {/* ACTIONS */} 
 
                 <div className="order-actions"> 
 
                   {status==="pending" && ( 
                     <> 
                       <button className="btn btn-success btn-sm" onClick={()=>openModal(order.id,"accept")}> 
                         Accept 
                       </button> 
 
                       <button className="btn btn-danger btn-sm" onClick={()=>openModal(order.id,"reject")}> 
                         Reject 
                       </button> 
                     </> 
                   )} 
 
                   {status==="preparing" && ( 
                     <button className="btn btn-primary btn-sm" onClick={()=>handleMarkReady(order.id)}> 
                       Mark Ready 
                     </button> 
                   )} 
 
                   {status==="ready" && (() => {
                     const ds = (order.delivery_status || "").toLowerCase();
                     if (ds === "delivered")
                       return (
                         <span className="action-completed delivery-delivered">
                           Delivered
                         </span>
                       );
                     if (ds === "accepted") return null;
                     return (
                       <span className="action-completed">
                         Waiting for Pickup
                       </span>
                     );
                   })()} 
 
                   {status==="rejected" && ( 
                     <span className="action-completed"> 
                       Rejected 
                     </span> 
                   )} 
 
                 </div> 
 
               </div> 
 
             ); 
 
           })} 
 
         </div> 
 
       )} 
 
       {/* MODAL */} 
 
       {showModal && ( 
 
         <div className="overlay"> 
 
           <div className="modal"> 
 
             <h3>{actionType==="accept" ? "Accept Order" : "Reject Order"}</h3> 
 
             {actionType==="accept" && ( 
 
               <input 
               type="number" 
               className="field" 
               placeholder="Preparation time (minutes)" 
               value={preparationTime} 
               onChange={(e)=>setPreparationTime(e.target.value)} 
               /> 
 
             )} 
 
             <div className="modal-actions"> 
 
               <button 
               className={`btn ${actionType==="accept" ? "btn-success" : "btn-danger"}`} 
               onClick={actionType==="accept" ? handleAcceptOrder : handleRejectOrder} 
               > 
                 Confirm 
               </button> 
 
               <button className="btn btn-ghost" onClick={closeModal}> 
                 Cancel 
               </button> 
 
             </div> 
 
           </div> 
 
         </div> 
 
       )} 
 
     </div> 
 
   ); 
 
 } 
 
 export default Orders;