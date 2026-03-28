import { useCallback, useEffect, useState } from "react";
import {
  getMenuItems,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  getAddons,
  addAddon,
  updateAddon,
  deleteAddon,
} from "logic/menuLogic";
import { getRestaurantNames } from "logic/restaurantLogic";
import { isSupabaseConfigured, supabaseConfigError } from "supabaseClient";
import "../styles/menu.css";

function Menu() {
  const [items, setItems] = useState([]);
  const [addons, setAddons] = useState([]);

  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState("");

  const [supabaseError, setSupabaseError] = useState("");

  const [showPopup, setShowPopup] = useState(false);
  const [editId, setEditId] = useState(null);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const [addonList, setAddonList] = useState([]);

  // LOAD ADDONS
  const loadAddons = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setSupabaseError(supabaseConfigError);
      setAddons([]);
      return;
    }

    try {
      setSupabaseError("");
      const data = await getAddons();
      setAddons(data || []);
    } catch (error) {
      console.error("Addons load error:", error);
    }
  }, []);

  // LOAD MENU ITEMS FOR SELECTED RESTAURANT
  const loadMenu = useCallback(
    async (restaurantId) => {
      if (!restaurantId) {
        setItems([]);
        return;
      }

      if (!isSupabaseConfigured) {
        setSupabaseError(supabaseConfigError);
        setItems([]);
        return;
      }

      try {
        setSupabaseError("");
        const data = await getMenuItems(restaurantId);
        setItems(data || []);
        loadAddons();
      } catch (error) {
        console.error("Menu load error:", error);
      }
    },
    [loadAddons],
  );

  // LOAD RESTAURANTS FOR DROPDOWN
  const loadRestaurants = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setSupabaseError(supabaseConfigError);
      setRestaurants([]);
      return;
    }

    try {
      setSupabaseError("");
      const data = await getRestaurantNames();
      setRestaurants(data || []);

      if (!selectedRestaurantId && data && data.length > 0) {
        setSelectedRestaurantId(data[0].id);
      }
    } catch (error) {
      console.error("Restaurant load error:", error);
    }
  }, [selectedRestaurantId]);

  const openAddPopup = () => {
    setEditId(null);
    setName("");
    setPrice("");
    setImageUrl("");
    setAddonList([]);
    setShowPopup(true);
  };

  const openEditPopup = (item) => {
    setEditId(item.id);
    setName(item.name);
    setPrice(item.price);
    setImageUrl(item.image_url || "");

    const itemAddons = addons.filter((a) => a.menu_item_id === item.id);
    setAddonList(itemAddons);

    setShowPopup(true);
  };

  const addAddonField = () => {
    setAddonList([...addonList, { name: "", price: "" }]);
  };

  const updateAddonField = (index, field, value) => {
    const updated = [...addonList];
    updated[index][field] = value;
    setAddonList(updated);
  };

  const deleteAddonField = async (index, addonId) => {
    if (addonId) {
      try {
        await deleteAddon(addonId);
      } catch (error) {
        console.error("Delete addon error:", error);
      }
    }

    const updated = addonList.filter((_, i) => i !== index);
    setAddonList(updated);
  };

  // SAVE MENU ITEM
  const saveItem = async () => {
    if (!selectedRestaurantId) {
      alert("Please select a restaurant first");
      return;
    }

    try {
      let itemId = editId;

      if (!editId) {
        const data = await addMenuItem({
          restaurant_id: selectedRestaurantId,
          name: name,
          price: price,
          image_url: imageUrl || null,
        });
        itemId = data.id;
      } else {
        await updateMenuItem(editId, { name, price, image_url: imageUrl || null });
      }

      for (const addon of addonList) {
        if (!addon.name) continue;
        if (addon.id) {
          await updateAddon(addon.id, {
            name: addon.name,
            price: addon.price,
          });
        } else {
          await addAddon({
            menu_item_id: itemId,
            name: addon.name,
            price: addon.price,
          });
        }
      }

      resetForm();
      loadMenu(selectedRestaurantId);
      loadAddons();
    } catch (err) {
      console.log("Save error:", err);
      alert("Menu save failed");
    }
  };

  const deleteItem = async (id) => {
    try {
      // Logic for deleting addons before item should be in deleteMenuItem or handled here
      await deleteMenuItem(id);
      loadMenu(selectedRestaurantId);
      loadAddons();
    } catch (error) {
      console.error("Delete item error:", error);
    }
  };

  const resetForm = () => {
    setShowPopup(false);
    setEditId(null);
    setName("");
    setPrice("");
    setImageUrl("");
    setAddonList([]);
  };

  useEffect(() => {
    loadRestaurants();
    loadAddons();
  }, [loadRestaurants, loadAddons]);

  useEffect(() => {
    if (selectedRestaurantId) {
      loadMenu(selectedRestaurantId);
    }
  }, [selectedRestaurantId, loadMenu]);

  return (
    <div className="menu-container">
      <div className="menu-header">
        <h2 className="page-title">Menu Management</h2>
        {supabaseError && <p style={{ color: "#b00020" }}>{supabaseError}</p>}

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

        <button className="btn btn-primary" onClick={openAddPopup}>
          + Add Item
        </button>
      </div>

      <div className="card card-pad">
        <table className="table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Item</th>
              <th>Price</th>
              <th>Add-ons</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {items.map((item) => {
              const itemAddons = addons.filter(
                (a) => a.menu_item_id === item.id,
              );

              return (
                <tr key={item.id}>
                  <td>
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="menu-item-image"
                      />
                    ) : (
                      <span className="menu-item-placeholder">—</span>
                    )}
                  </td>
                  <td>{item.name}</td>
                  <td>₹{item.price}</td>

                  <td>
                    {itemAddons.length > 0
                      ? itemAddons.map((a) => (
                          <div key={a.id}>
                            + {a.name} ₹{a.price}
                          </div>
                        ))
                      : "No Add-ons"}
                  </td>

                  <td>
                    <div className="row-actions">
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => openEditPopup(item)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => deleteItem(item.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showPopup && (
        <div className="overlay">
          <div className="modal">
            <h3>{editId ? "Edit Menu Item" : "Add Menu Item"}</h3>

            <input
              className="field"
              placeholder="Item Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <input
              className="field"
              placeholder="Image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />

            <input
              className="field"
              placeholder="Price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />

            <h4>Add-ons</h4>

            {addonList.map((addon, index) => (
              <div key={index} className="addon-row">
                <input
                  className="field"
                  placeholder="Addon name"
                  value={addon.name}
                  onChange={(e) =>
                    updateAddonField(index, "name", e.target.value)
                  }
                />

                <input
                  className="field"
                  placeholder="Price"
                  value={addon.price}
                  onChange={(e) =>
                    updateAddonField(index, "price", e.target.value)
                  }
                />

                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => deleteAddonField(index, addon.id)}
                >
                  X
                </button>
              </div>
            ))}

            <button className="btn btn-ghost" onClick={addAddonField}>
              + Add Add-on
            </button>

            <div className="popup-actions">
              <button className="btn btn-primary" onClick={saveItem}>
                Save
              </button>
              <button className="btn btn-ghost" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Menu;
