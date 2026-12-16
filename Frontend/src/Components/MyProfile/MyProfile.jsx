import React, { useEffect, useRef, useState } from "react";
import { FiUser, FiCamera, FiCheck, FiMail, FiPhone, FiMapPin, FiShield } from "react-icons/fi";
import "./MyProfile.css";

const API_ORIGIN = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");

const resolveAvatar = (img) => {
  if (!img) return "";
  if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("blob:")) return img;
  return `${API_ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
};

const MyProfile = () => {
  const [profile, setProfile] = useState({
    name: "",
    username: "",
    email: "",
    role: "",
    phone: "",
    address: "",
    avatar: "",
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const fileRef = useRef(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    let active = true;
    fetch(`${import.meta.env.VITE_API_URL}/auth/profile`, { credentials: "include" })
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (json.success && json.user) {
          setProfile({
            name: json.user.name || "",
            username: json.user.username || "",
            email: json.user.email || "",
            role: json.user.role || "Member",
            phone: json.user.phone || "",
            address: json.user.address || "",
            avatar: json.user.avatar || "",
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please select an image file.", "danger");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast("Profile picture must be smaller than 2 MB.", "danger");
      return;
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    e.target.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!profile.name.trim()) {
      showToast("Name is required.", "danger");
      return;
    }

    const fd = new FormData();
    fd.append("name", profile.name.trim());
    fd.append("phone", profile.phone.trim());
    fd.append("address", profile.address.trim());
    if (avatarFile) {
      fd.append("avatar", avatarFile);
    }

    try {
      setSaving(true);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/profile`, {
        method: "PUT",
        credentials: "include",
        body: fd,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Could not update profile");

      const storage = localStorage.getItem("account_session") ? localStorage : sessionStorage;
      storage.setItem("account_session", JSON.stringify(json.user));
      window.dispatchEvent(new Event("unt-profile-updated"));

      setProfile((p) => ({
        ...p,
        name: json.user.name || "",
        phone: json.user.phone || "",
        address: json.user.address || "",
        avatar: json.user.avatar || "",
      }));
      setAvatarFile(null);
      setAvatarPreview("");
      showToast("Profile updated successfully!");
    } catch (err) {
      showToast(err.message || "Could not update profile", "danger");
    } finally {
      setSaving(false);
    }
  };

  const displayAvatar = avatarPreview || resolveAvatar(profile.avatar);

  return (
    <div className="MyProfile">
      {toast && (
        <div className={`MyProfile__toast MyProfile__toast--${toast.type}`}>{toast.message}</div>
      )}

      <header className="MyProfile__header">
        <div className="MyProfile__icon">
          <FiUser />
        </div>
        <div>
          <h1 className="MyProfile__title">My Profile</h1>
          <p className="MyProfile__subtitle">Manage your account details and profile picture</p>
        </div>
      </header>

      <div className="MyProfile__card">
        {loading ? (
          <div className="MyProfile__loading">Loading profile...</div>
        ) : (
          <form className="MyProfile__grid" onSubmit={handleSubmit}>
            <div className="MyProfile__avatarSection">
              <div className="MyProfile__avatarWrap">
                {displayAvatar ? (
                  <img src={displayAvatar} alt={profile.name} className="MyProfile__avatarImg" />
                ) : (
                  <span className="MyProfile__avatarFallback">
                    {(profile.name || "U").charAt(0).toUpperCase()}
                  </span>
                )}
                <button
                  type="button"
                  className="MyProfile__avatarBtn"
                  onClick={() => fileRef.current?.click()}
                  title="Change profile picture"
                >
                  <FiCamera size={16} />
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleFileChange}
                />
              </div>
              <h3 className="MyProfile__displayName">{profile.name || "User"}</h3>
              <span className="MyProfile__roleBadge">
                <FiShield size={13} />
                {profile.role}
              </span>
              <button
                type="button"
                className="MyProfile__uploadTextBtn"
                onClick={() => fileRef.current?.click()}
              >
                Upload New Photo
              </button>
              <small className="MyProfile__hint">Any image format &bull; Max 2MB</small>
            </div>

            <div className="MyProfile__fields">
              <div className="MyProfile__row">
                <div className="MyProfile__field">
                  <label className="MyProfile__label" htmlFor="profile-name">
                    Full / Restaurant Name <span>*</span>
                  </label>
                  <div className="MyProfile__inputWrap">
                    <FiUser className="MyProfile__fieldIcon" />
                    <input
                      id="profile-name"
                      type="text"
                      className="MyProfile__input"
                      value={profile.name}
                      onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Enter your name"
                    />
                  </div>
                </div>

                <div className="MyProfile__field">
                  <label className="MyProfile__label" htmlFor="profile-email">
                    Email Address
                  </label>
                  <div className="MyProfile__inputWrap">
                    <FiMail className="MyProfile__fieldIcon" />
                    <input
                      id="profile-email"
                      type="email"
                      className="MyProfile__input"
                      value={profile.email}
                      disabled
                    />
                  </div>
                </div>
              </div>

              <div className="MyProfile__row">
                <div className="MyProfile__field">
                  <label className="MyProfile__label" htmlFor="profile-phone">
                    Phone Number
                  </label>
                  <div className="MyProfile__inputWrap">
                    <FiPhone className="MyProfile__fieldIcon" />
                    <input
                      id="profile-phone"
                      type="text"
                      className="MyProfile__input"
                      value={profile.phone}
                      onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="Enter phone number"
                    />
                  </div>
                </div>

                <div className="MyProfile__field">
                  <label className="MyProfile__label" htmlFor="profile-username">
                    Login ID / Username
                  </label>
                  <div className="MyProfile__inputWrap">
                    <FiShield className="MyProfile__fieldIcon" />
                    <input
                      id="profile-username"
                      type="text"
                      className="MyProfile__input"
                      value={profile.username}
                      disabled
                    />
                  </div>
                </div>
              </div>

              <div className="MyProfile__field">
                <label className="MyProfile__label" htmlFor="profile-address">
                  Address
                </label>
                <div className="MyProfile__inputWrap">
                  <FiMapPin className="MyProfile__fieldIcon" />
                  <input
                    id="profile-address"
                    type="text"
                    className="MyProfile__input"
                    value={profile.address}
                    onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value }))}
                    placeholder="Enter address"
                  />
                </div>
              </div>

              <div className="MyProfile__actions">
                <button type="submit" className="MyProfile__saveBtn" disabled={saving}>
                  <FiCheck />
                  <span>{saving ? "Saving..." : "Save Profile"}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default MyProfile;
