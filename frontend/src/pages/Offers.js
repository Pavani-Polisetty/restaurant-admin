import { useCallback, useEffect, useState } from "react";
import { supabase, supabaseConfigError } from "supabaseClient";
import "../styles/offers.css";

function Offers() {
  const [offers, setOffers] = useState([]);

  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState("percentage");
  const [discountValue, setDiscountValue] = useState("");
  const [minOrderValue, setMinOrderValue] = useState("");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [supabaseError, setSupabaseError] = useState("");

  // LOAD RESTAURANTS FOR DROPDOWN
  const loadRestaurants = useCallback(async () => {
    if (!supabase) {
      setRestaurants([]);
      setSupabaseError(supabaseConfigError);
      return;
    }

    setSupabaseError("");
    const { data, error } = await supabase
      .from("restaurants")
      .select("id, name")
      .order("name", { ascending: true });

    if (error) {
      console.error("Restaurant load error:", error);
      return;
    }

    setRestaurants(data || []);

    if (!selectedRestaurantId && data && data.length > 0) {
      setSelectedRestaurantId(data[0].id);
    }
  }, [selectedRestaurantId]);

  // LOAD OFFERS FOR SELECTED RESTAURANT
  const loadOffers = async (restaurantId) => {
    if (!restaurantId) {
      setOffers([]);
      return;
    }

    if (!supabase) {
      setOffers([]);
      setSupabaseError(supabaseConfigError);
      return;
    }

    setSupabaseError("");
    const { data, error } = await supabase
      .from("offers")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Offers load error:", error);
      return;
    }

    setOffers(data || []);
  };

  // ADD OFFER
  const handleAddOffer = async () => {
    if (!selectedRestaurantId) {
      alert("Please select a restaurant first");
      return;
    }

    if (!title || !discountValue) {
      alert("Please fill required fields");
      return;
    }

    const { error } = await supabase.from("offers").insert([
      {
        title: title,
        description: description,
        discount_type: discountType,
        discount_value: Number(discountValue),
        min_order_value: Number(minOrderValue),
        max_discount: Number(maxDiscount),
        restaurant_id: selectedRestaurantId,
        active: true,
      },
    ]);

    if (error) {
      console.error("Offer insert error:", error);
      alert(`Offer creation failed: ${error.message}`);
      return;
    }

    setTitle("");
    setDescription("");
    setDiscountValue("");
    setMinOrderValue("");
    setMaxDiscount("");

    loadOffers(selectedRestaurantId);
  };

  // DELETE OFFER
  const handleDeleteOffer = async (id) => {
    const { error } = await supabase.from("offers").delete().eq("id", id);
    if (error) {
      console.error("Delete offer error:", error);
      return;
    }
    loadOffers(selectedRestaurantId);
  };

  useEffect(() => {
    loadRestaurants();
  }, [loadRestaurants]);

  useEffect(() => {
    if (selectedRestaurantId) {
      loadOffers(selectedRestaurantId);
    }
  }, [selectedRestaurantId]);

  return (
    <div className="offers-container">
      <h2 className="page-title">Offers</h2>
      {supabaseError && <p style={{ color: "#b00020" }}>{supabaseError}</p>}

      {/* Restaurant selector so offers can be managed for different restaurants */}
      <div className="restaurant-select">
        <label>Select Restaurant: </label>
        <select
          className="field"
          value={selectedRestaurantId}
          onChange={(e) => setSelectedRestaurantId(e.target.value)}
        >
          <option value="">-- Choose Restaurant --</option>
          {restaurants.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>

      <div className="card card-pad offer-form">
        <input
          className="field"
          placeholder="Offer Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          className="field"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <select
          className="field"
          value={discountType}
          onChange={(e) => setDiscountType(e.target.value)}
        >
          <option value="percentage">Percentage</option>
          <option value="flat">Flat</option>
        </select>

        <input
          type="number"
          className="field"
          placeholder="Discount Value"
          value={discountValue}
          onChange={(e) => setDiscountValue(e.target.value)}
        />

        <input
          type="number"
          className="field"
          placeholder="Minimum Order Value"
          value={minOrderValue}
          onChange={(e) => setMinOrderValue(e.target.value)}
        />

        <input
          type="number"
          className="field"
          placeholder="Max Discount"
          value={maxDiscount}
          onChange={(e) => setMaxDiscount(e.target.value)}
        />

        <div className="offer-actions">
          <button className="btn btn-primary" onClick={handleAddOffer}>
            Add Offer
          </button>
        </div>
      </div>

      <hr />

      <h2>Your Restaurant Offers</h2>

      {offers.length === 0 ? (
        <p>No offers available</p>
      ) : (
        offers.map((offer) => (
          <div className="offer-card card card-pad" key={offer.id}>
            <h3>{offer.title}</h3>

            <p>{offer.description}</p>

            <p>
              Discount:
              {offer.discount_type === "percentage"
                ? `${offer.discount_value}%`
                : `₹${offer.discount_value}`}
            </p>

            <p>Min Order: ₹{offer.min_order_value}</p>

            <p>Max Discount: ₹{offer.max_discount}</p>

            <button
              className="btn btn-danger btn-sm"
              onClick={() => handleDeleteOffer(offer.id)}
            >
              Delete
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default Offers;
