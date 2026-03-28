import { useState } from "react";
import { addMenuItem } from "logic/menuLogic";

function AddMenuItem() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");

  const addItem = async () => {
    try {
      await addMenuItem({
        name,
        price,
      });

      alert("Item added");
    } catch (error) {
      console.error("Add item error:", error);
      alert("Failed to add item");
    }
  };

  return (
    <div>
      <h2 className="page-title">Add Menu Item</h2>

      <div className="card card-pad" style={{ maxWidth: 560 }}>
        <input
          className="field"
          placeholder="Item name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <br />
        <br />

        <input
          className="field"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />

        <br />
        <br />

        <button className="btn btn-primary" onClick={addItem}>
          Add Item
        </button>
      </div>
    </div>
  );
}

export default AddMenuItem;
