import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  FiMapPin,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiCheckCircle,
  FiHome,
  FiBriefcase,
  FiTag,
} from "react-icons/fi";
import "./SavedAddress.css";

const API_URL = import.meta.env.VITE_API_URL;

const LABEL_OPTIONS = [
  { value: "Home", icon: <FiHome size={15} /> },
  { value: "Work", icon: <FiBriefcase size={15} /> },
  { value: "Other", icon: <FiTag size={15} /> },
];

const emptyForm = {
  label: "Home",
  fullName: "",
  phone: "",
  address: "",
  city: "",
  pinCode: "",
  isDefault: false,
};

const SavedAddress = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const cameFromCart = searchParams.get("from") === "cart" || location.state?.from === "/cart";

  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });

  const syncDefaultLocal = (list) => {
    const def = list.find((a) => a.isDefault) || list[0];
    if (def?.address) {
      localStorage.setItem("unt_delivery_address", def.address);
    } else {
      localStorage.removeItem("unt_delivery_address");
    }
  };

  const loadAddresses = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/saved-addresses`, { credentials: "include" });
      const data = await res.json();
      if (res.ok && data.success) {
        const list = Array.isArray(data.data) ? data.data : [];
        setAddresses(list);
        syncDefaultLocal(list);
      }
    } catch {
      setStatusMsg({ type: "error", text: "Could not load saved addresses." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setStatusMsg({ type: "", text: "" });
  };

  const openEdit = (addr) => {
    setEditingId(addr._id);
    setForm({
      label: addr.label || "Home",
      fullName: addr.fullName || "",
      phone: addr.phone || "",
      address: addr.address || "",
      city: addr.city || "",
      pinCode: addr.pinCode || "",
      isDefault: Boolean(addr.isDefault),
    });
    setShowForm(true);
    setStatusMsg({ type: "", text: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.address.trim()) {
      setStatusMsg({ type: "error", text: "Delivery address is required." });
      return;
    }
    setSaving(true);
    setStatusMsg({ type: "", text: "" });
    try {
      const url = editingId
        ? `${API_URL}/saved-addresses/${editingId}`
        : `${API_URL}/saved-addresses`;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to save address");
      }
      const list = Array.isArray(data.data) ? data.data : [];
      setAddresses(list);
      syncDefaultLocal(list);
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      setStatusMsg({
        type: "success",
        text: editingId ? "Address updated successfully." : "Address saved successfully.",
      });
      if (cameFromCart) {
        navigate("/cart");
      }
    } catch (err) {
      setStatusMsg({ type: "error", text: err.message || "Error saving address." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/saved-addresses/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Failed to delete");
      const list = Array.isArray(data.data) ? data.data : [];
      setAddresses(list);
      syncDefaultLocal(list);
      setStatusMsg({ type: "success", text: "Address removed." });
    } catch (err) {
      setStatusMsg({ type: "error", text: err.message });
    }
  };

  const setAsDefault = async (addr) => {
    try {
      const res = await fetch(`${API_URL}/saved-addresses/${addr._id}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDefault: true }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Failed to update");
      const list = Array.isArray(data.data) ? data.data : [];
      setAddresses(list);
      syncDefaultLocal(list);
      setStatusMsg({ type: "success", text: "Default delivery address updated." });
    } catch (err) {
      setStatusMsg({ type: "error", text: err.message });
    }
  };

  return (
    <div className="SavedAddr">
      <div className="SavedAddr__header">
        <div>
          <h1 className="SavedAddr__title">Saved Addresses</h1>
          <p className="SavedAddr__subtitle">
            Manage your delivery addresses for faster checkout.
          </p>
        </div>
        <button type="button" className="SavedAddr__addBtn" onClick={openAdd}>
          <FiPlus size={17} /> Add New Address
        </button>
      </div>

      {statusMsg.text && (
        <div className={`SavedAddr__alert is-${statusMsg.type}`}>{statusMsg.text}</div>
      )}

      {showForm && (
        <form className="SavedAddr__formCard" onSubmit={handleSubmit}>
          <div className="SavedAddr__formTopRow">
            <h2 className="SavedAddr__formTitle">
              {editingId ? "Edit Address" : "Add Delivery Address"}
            </h2>
            <div className="SavedAddr__labelWrap">
              <span className="SavedAddr__labelCaption">Address Label</span>
              <div className="SavedAddr__labelGroup" role="radiogroup" aria-label="Address Label">
                {LABEL_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={form.label === opt.value}
                    className={`SavedAddr__labelBtn ${form.label === opt.value ? "is-active" : ""}`}
                    onClick={() => setForm({ ...form, label: opt.value })}
                  >
                    {opt.icon}
                    <span>{opt.value}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="SavedAddr__formGrid">
            <div className="SavedAddr__field">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Receiver name"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div className="SavedAddr__field">
              <label>Phone Number</label>
              <input
                type="tel"
                placeholder="10-digit mobile number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="SavedAddr__field">
              <label>City</label>
              <input
                type="text"
                placeholder="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div className="SavedAddr__field SavedAddr__fieldFull">
              <label>Complete Address *</label>
              <input
                type="text"
                placeholder="House / Flat no., Street, Landmark"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                required
              />
            </div>
            <div className="SavedAddr__field">
              <label>PIN Code</label>
              <input
                type="text"
                placeholder="e.g. 751001"
                value={form.pinCode}
                onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
              />
            </div>
            <div className="SavedAddr__field SavedAddr__checkboxField">
              <label className="SavedAddr__checkbox">
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                />
                <span>Set as default delivery address</span>
              </label>
            </div>
          </div>

          <div className="SavedAddr__formActions">
            <button
              type="button"
              className="SavedAddr__cancelBtn"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button type="submit" className="SavedAddr__saveBtn" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update Address" : "Save Address"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="SavedAddr__empty">Loading saved addresses...</div>
      ) : addresses.length === 0 ? (
        <div className="SavedAddr__empty">
          <FiMapPin size={32} />
          <h3>No saved addresses yet</h3>
          <p>Add your home or work address for one-click delivery checkout.</p>
        </div>
      ) : (
        <div className="SavedAddr__grid">
          {addresses.map((addr) => (
            <article
              key={addr._id}
              className={`SavedAddr__card ${addr.isDefault ? "is-default" : ""}`}
            >
              <div className="SavedAddr__cardTop">
                <span className="SavedAddr__labelPill">{addr.label || "Home"}</span>
                {addr.isDefault && (
                  <span className="SavedAddr__defaultBadge">
                    <FiCheckCircle size={13} /> Default
                  </span>
                )}
              </div>

              {addr.fullName && <h3 className="SavedAddr__name">{addr.fullName}</h3>}
              <p className="SavedAddr__text">
                {addr.address}
                {addr.city ? `, ${addr.city}` : ""}
                {addr.pinCode ? ` - ${addr.pinCode}` : ""}
              </p>
              {addr.phone && <p className="SavedAddr__phone">Phone: {addr.phone}</p>}

              <div className="SavedAddr__cardActions">
                {!addr.isDefault && (
                  <button
                    type="button"
                    className="SavedAddr__defBtn"
                    onClick={() => setAsDefault(addr)}
                  >
                    Set Default
                  </button>
                )}
                <button
                  type="button"
                  className="SavedAddr__iconBtn"
                  onClick={() => openEdit(addr)}
                  title="Edit"
                >
                  <FiEdit2 size={15} />
                </button>
                <button
                  type="button"
                  className="SavedAddr__iconBtn is-del"
                  onClick={() => handleDelete(addr._id)}
                  title="Delete"
                >
                  <FiTrash2 size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedAddress;
