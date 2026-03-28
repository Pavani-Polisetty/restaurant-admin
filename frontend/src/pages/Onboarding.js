import { useEffect, useState } from "react";
import {
  getRestaurants,
  addRestaurant,
  updateRestaurant,
  deleteRestaurantCascade,
} from "logic/restaurantLogic";
import { isSupabaseConfigured, supabaseConfigError } from "supabaseClient";
import "../styles/onboarding.css";

function Onboarding() {
  const [restaurants, setRestaurants] = useState([]);
  const [editId, setEditId] = useState(null);
  const [supabaseError, setSupabaseError] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [owner, setOwner] = useState("");
  const [phone, setPhone] = useState("");
  const [openTime, setOpenTime] = useState("");
  const [closeTime, setCloseTime] = useState("");
  const [tax, setTax] = useState("");
  const [category, setCategory] = useState("");
  const [rating, setRating] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  // LOAD RESTAURANTS
  const loadRestaurants = async () => {
    if (!isSupabaseConfigured) {
      setSupabaseError(supabaseConfigError);
      setRestaurants([]);
      return;
    }

    setSupabaseError("");
    try {
      const data = await getRestaurants();
      setRestaurants(data || []);
    } catch (error) {
      console.error("Restaurants load error:", error);
    }
  };

  // SAVE RESTAURANT
  const saveRestaurant = async () => {
    if (!name) {
      alert("Restaurant name required");
      return;
    }

    const restaurantData = {
      name,
      description,
      address,
      owner_name: owner,
      phone,
      opening_time: openTime,
      closing_time: closeTime,
      tax,
      category,
      rating,
      image_url: imageUrl,
    };

    try {
      if (editId) {
        await updateRestaurant(editId, restaurantData);
        alert("Restaurant updated");
      } else {
        await addRestaurant(restaurantData);
        alert("Restaurant added");
      }
      resetForm();
      loadRestaurants();
    } catch (error) {
      console.error("Save restaurant error:", error);
      alert("Save failed");
    }
  };

  // EDIT RESTAURANT
  const editRestaurant = (r) => {
    setEditId(r.id);

    setName(r.name || "");
    setDescription(r.description || "");
    setAddress(r.address || "");
    setOwner(r.owner_name || "");
    setPhone(r.phone || "");
    setOpenTime(r.opening_time || "");
    setCloseTime(r.closing_time || "");
    setTax(r.tax || "");
    setCategory(r.category || "");
    setRating(r.rating || "");
    setImageUrl(r.image_url || "");
  };

  // DELETE RESTAURANT (via DB function - cascade deletes server-side)
  const handleDeleteRestaurant = async (id) => {
    const confirmDelete = window.confirm(
      "Delete this restaurant? This will also remove its menu, offers and orders.",
    );

    if (!confirmDelete) return;

    try {
      await deleteRestaurantCascade(id);
      setRestaurants((prev) => prev.filter((r) => String(r.id) !== String(id)));
      await loadRestaurants();
    } catch (error) {
      console.error("Delete failed:", error);
      alert(error?.message || "Delete failed");
    }
  };

  // RESET FORM
  const resetForm = () => {
    setEditId(null);

    setName("");
    setDescription("");
    setAddress("");
    setOwner("");
    setPhone("");
    setOpenTime("");
    setCloseTime("");
    setTax("");
    setCategory("");
    setRating("");
    setImageUrl("");
  };

  useEffect(() => {
    loadRestaurants();
  }, []);

  return (
    <div className="onboard-wrapper">
      <h2 className="page-title">Restaurant Management</h2>
      {supabaseError && <p style={{ color: "#b00020" }}>{supabaseError}</p>}

      <div className="card card-pad form-card">
        <div className="form-grid">
          <input
            className="field"
            placeholder="Restaurant Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            className="field"
            placeholder="Owner Name"
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
          />

          <input
            className="field"
            placeholder="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <input
            className="field"
            placeholder="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />

          <input
            type="time"
            className="field"
            value={openTime}
            onChange={(e) => setOpenTime(e.target.value)}
          />

          <input
            type="time"
            className="field"
            value={closeTime}
            onChange={(e) => setCloseTime(e.target.value)}
          />

          <input
            className="field"
            placeholder="Tax (%)"
            value={tax}
            onChange={(e) => setTax(e.target.value)}
          />

          <input
            className="field"
            placeholder="Rating"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
          />
        </div>

        <textarea
          className="field"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <textarea
          className="field"
          placeholder="Address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />

        <input
          className="field"
          placeholder="Image URL"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />

        <div className="form-buttons">
          <button className="btn btn-primary" onClick={saveRestaurant}>
            {editId ? "Update Restaurant" : "Add Restaurant"}
          </button>

          <button className="btn btn-ghost" onClick={resetForm}>
            Clear
          </button>
        </div>
      </div>

      <div className="card card-pad table-card">
        <h3>Restaurants</h3>

        <div className="restaurant-cards">
          {restaurants.map((r) => (
            <div key={r.id} className="restaurant-card">
              <div className="restaurant-card-main">
                <img
                  src={r.image_url}
                  alt={r.name}
                  className="restaurant-card-image"
                />
                <div className="restaurant-card-info">
                  <h4 className="restaurant-card-name">{r.name}</h4>
                  <p className="restaurant-card-owner">
                    <strong>Owner:</strong> {r.owner_name || "-"}
                  </p>
                  <p className="restaurant-card-phone">
                    <strong>Phone:</strong> {r.phone || "-"}
                  </p>
                  {r.category && (
                    <p className="restaurant-card-meta">
                      <strong>Category:</strong> {r.category}
                    </p>
                  )}
                  {r.rating && (
                    <p className="restaurant-card-meta">
                      <strong>Rating:</strong> {r.rating}
                    </p>
                  )}
                </div>
              </div>

              <div className="restaurant-card-actions">
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => editRestaurant(r)}
                >
                  Edit
                </button>

                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDeleteRestaurant(r.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Onboarding;
