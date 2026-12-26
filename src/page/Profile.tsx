
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "../store/authstore";
import "../styles/Profile.css";

interface User {
  name: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
}

interface Address {
  id: number;
  nickname: string;
  phone: string;
  firstName: string;
  lastName: string;
  fullAddress: string;
  city: string;
  state: string;
  pincode: string;
  isPrimary: boolean;
}

type AddressForm = Omit<Address, "id">;

type ProfileTab = "account" | "orders" | "addresses";
type OrderTab = "ongoing" | "completed" | "cancelled";
type OrderStatus = "Pending" | "Confirmed" | "Shipped" | "Delivered" | "Cancelled";

interface OrderItem {
  name: string;
  image: string;
  price: number;
  qty: number;
}

interface Order {
  id: string;
  date: string;
  status: OrderStatus;
  payment?: string;
  items: OrderItem[];
  total: number;
}

interface TabItem {
  key: ProfileTab;
  label: string;
}

interface OrderTabItem {
  key: OrderTab;
  label: string;
  statuses: OrderStatus[];
}

const EMPTY_USER: User = {
  name: "",
  email: "",
  phone: "",
  dob: "",
  gender: "",
};

const EMPTY_ADDRESS: AddressForm = {
  nickname: "",
  phone: "",
  firstName: "",
  lastName: "",
  fullAddress: "",
  city: "",
  state: "",
  pincode: "",
  isPrimary: false,
};

const TABS: TabItem[] = [
  { key: "account", label: "MY ACCOUNT" },
  { key: "orders", label: "MY ORDERS" },
  { key: "addresses", label: "SAVED ADDRESSES" },
];

const ORDER_TABS: OrderTabItem[] = [
  {
    key: "ongoing",
    label: "Ongoing",
    statuses: ["Pending", "Confirmed", "Shipped"],
  },
  {
    key: "completed",
    label: "Completed",
    statuses: ["Delivered"],
  },
  {
    key: "cancelled",
    label: "Cancelled",
    statuses: ["Cancelled"],
  },
];

const TRACK_STEPS: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Shipped",
  "Delivered",
];

const STEP_LABEL: Record<string, string> = {
  Pending: "Order Placed",
  Confirmed: "Confirmed",
  Shipped: "Shipped",
  Delivered: "Delivered",
};

const CRUMB: Record<ProfileTab, string> = {
  account: "Profile",
  orders: "Orders",
  addresses: "Saved Addresses",
};

const ADDRESS_FIELDS: {
  key: Exclude<keyof AddressForm, "isPrimary">;
  label: string;
  type: string;
}[] = [
  { key: "nickname", label: "ADDRESS NICKNAME", type: "text" },
  { key: "phone", label: "PHONE", type: "tel" },
  { key: "firstName", label: "FIRST NAME", type: "text" },
  { key: "lastName", label: "LAST NAME", type: "text" },
  { key: "fullAddress", label: "FULL ADDRESS", type: "textarea" },
  { key: "city", label: "CITY", type: "text" },
  { key: "state", label: "STATE", type: "text" },
  { key: "pincode", label: "PINCODE", type: "tel" },
];

const formatDob = (iso: string): string =>
  iso ? new Date(iso).toLocaleDateString("en-GB") : "";

const formatPrice = (n: number): string =>
  `₹${Number(n).toLocaleString("en-IN")}`;

const formatOrderDate = (iso: string): string =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

const read = <T,>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key: string, value: unknown): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

function Profile() {
  const navigate = useNavigate();
  const authUser = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  const logout = useAuthStore((state) => state.logout);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [params, setParams] = useSearchParams();

  const requestedTab = params.get("tab");

  const tab: ProfileTab = TABS.some((t) => t.key === requestedTab)
    ? (requestedTab as ProfileTab)
    : "account";

  const [user, setUser] = useState<User>(() => {
    const savedUser = read<Partial<User>>("user", {});
    const registeredUser = read<Partial<User>>("registeredUser", {});

    return {
      ...EMPTY_USER,
      ...savedUser,
      name: authUser?.fullName || registeredUser.name || savedUser.name || "",
      email: authUser?.email || registeredUser.email || savedUser.email || "",
      phone: authUser?.phone || registeredUser.phone || savedUser.phone || "",
    };
  });

  useEffect(() => {
    if (!authUser) return;

    setUser((current) => {
      const updated: User = {
        ...current,
        name: authUser.fullName || current.name,
        email: authUser.email || current.email,
        phone: authUser.phone || current.phone,
      };

      write("user", updated);
      return updated;
    });
  }, [authUser]);

  const [editing, setEditing] = useState<boolean>(false);
  const [draft, setDraft] = useState<User>(user);
  const [errors, setErrors] = useState<Partial<Record<keyof User, string>>>({});

  const [orders, setOrders] = useState<Order[]>(() =>
    read<Order[]>("orders", [])
  );

  const [orderTab, setOrderTab] = useState<OrderTab>("ongoing");
  const [trackOrder, setTrackOrder] = useState<Order | null>(null);

  const [addresses, setAddresses] = useState<Address[]>(() =>
    read<Partial<Address>[]>("addresses", []).map((a, index) => ({
      id: a.id ?? Date.now() + index,
      nickname: a.nickname ?? "Home",
      phone: a.phone ?? "",
      firstName: a.firstName ?? (a as Partial<Address> & { name?: string }).name?.split(" ")[0] ?? "",
      lastName: a.lastName ?? (a as Partial<Address> & { name?: string }).name?.split(" ").slice(1).join(" ") ?? "",
      fullAddress: a.fullAddress ?? (a as Partial<Address> & { line?: string }).line ?? "",
      city: a.city ?? "",
      state: a.state ?? "",
      pincode: a.pincode ?? "",
      isPrimary: a.isPrimary ?? false,
    }))
  );

  const [showForm, setShowForm] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AddressForm>(EMPTY_ADDRESS);

  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof AddressForm, string>>
  >({});

  const [toast, setToast] = useState<string>("");

  const showToast = (msg: string): void => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  const cancelOrder = (id: string): void => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;

    const next = orders.map((o) =>
      o.id === id ? { ...o, status: "Cancelled" as const } : o
    );

    setOrders(next);
    write("orders", next);
    setTrackOrder(null);
    showToast("Order cancelled successfully.");
  };

  const activeStatuses =
    ORDER_TABS.find((t) => t.key === orderTab)?.statuses ?? [];

  const visibleOrders = orders
    .filter((o) => activeStatuses.includes(o.status || "Pending"))
    .sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

  const startEdit = (): void => {
    setDraft(user);
    setErrors({});
    setEditing(true);
  };

  const cancelEdit = (): void => {
    setEditing(false);
    setErrors({});
  };

  const handleDraft = <K extends keyof User>(
    key: K,
    value: User[K]
  ): void => {
    setDraft((d) => ({ ...d, [key]: value }));
  };

  const saveProfile = (): void => {
    const e: Partial<Record<keyof User, string>> = {};

    if (!draft.name.trim()) e.name = "Please enter your full name.";

    if (!/^\S+@\S+\.\S+$/.test(draft.email)) {
      e.email = "Please enter a valid email address.";
    }

    if (!/^\d{10}$/.test(draft.phone)) {
      e.phone = "Please enter a valid 10-digit phone number.";
    }

    setErrors(e);

    if (Object.keys(e).length) return;

    const next: User = {
      ...draft,
      name: draft.name.trim(),
      email: draft.email.trim(),
    };

    setUser(next);
    updateUser({
      fullName: next.name,
      email: next.email,
      phone: next.phone,
    });
    write("user", next);
    setEditing(false);
    showToast("Profile updated successfully.");
  };

  const handleForm = <K extends keyof AddressForm>(
    key: K,
    value: AddressForm[K]
  ): void => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const openAdd = (): void => {
    setForm(EMPTY_ADDRESS);
    setFormErrors({});
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (a: Address): void => {
    setForm({
      nickname: a.nickname,
      phone: a.phone,
      firstName: a.firstName,
      lastName: a.lastName,
      fullAddress: a.fullAddress,
      city: a.city,
      state: a.state,
      pincode: a.pincode,
      isPrimary: a.isPrimary,
    });

    setFormErrors({});
    setEditingId(a.id);
    setShowForm(true);
  };

  const closeForm = (): void => {
    setShowForm(false);
    setForm(EMPTY_ADDRESS);
    setFormErrors({});
    setEditingId(null);
  };

  const saveAddress = (): void => {
    const e: Partial<Record<keyof AddressForm, string>> = {};

    if (!form.nickname.trim()) e.nickname = "Please select an address type.";
    if (!/^\d{10}$/.test(form.phone)) e.phone = "Please enter a valid 10-digit mobile number.";
    if (!form.firstName.trim()) e.firstName = "Please enter your first name.";
    if (!form.lastName.trim()) e.lastName = "Please enter your last name.";
    if (form.fullAddress.trim().length < 10) e.fullAddress = "Please enter a complete address (at least 10 characters).";
    if (!form.city.trim()) e.city = "Please enter your city.";
    if (!form.state.trim()) e.state = "Please enter your state.";
    if (!/^\d{6}$/.test(form.pincode)) e.pincode = "Please enter a valid 6-digit PIN code.";

    setFormErrors(e);

    if (Object.keys(e).length) return;

    const normalizedForm = form.isPrimary
      ? { ...form }
      : form;

    const next: Address[] = addresses.map((a) => ({
      ...a,
      isPrimary: normalizedForm.isPrimary ? false : a.isPrimary,
    }));

    const savedAddresses: Address[] = editingId
      ? next.map((a) => a.id === editingId ? { ...a, ...normalizedForm } : a)
      : [...next, { ...normalizedForm, id: Date.now(), isPrimary: normalizedForm.isPrimary || next.length === 0 }];

    setAddresses(savedAddresses);
    write("addresses", savedAddresses);
    showToast(editingId ? "Address updated successfully." : "Address saved successfully.");
    closeForm();
  };

  const deleteAddress = (id: number): void => {
    if (!window.confirm("Are you sure you want to delete this address?")) return;

    const next = addresses.filter((a) => a.id !== id);
    setAddresses(next);
    write("addresses", next);
    showToast("Address deleted successfully.");
  };

  const signOut = (): void => {
    logout();
    setShowLogoutModal(false);
    navigate("/login", { replace: true });
  };

  const goTab = (key: ProfileTab): void => {
    setParams(key === "account" ? {} : { tab: key });
  };

  return (
    <main className="pfPage">
      <div className="pfInner">
        <nav className="pfCrumb">
          <Link to="/">Home</Link>
          <span>&gt;</span>
          <span>{CRUMB[tab]}</span>
        </nav>

        <div className="pfLayout">
          <aside className="pfSide">
            <div className="pfAvatar">
              <img
                src="/logo1.png"
                alt="Nagauri Sringar"
                onError={(e) => {
                  if (!e.currentTarget.dataset.fallback) {
                    e.currentTarget.dataset.fallback = "1";
                    e.currentTarget.src = "/logo.png";
                  }
                }}
              />

              <span className="pfNameBadge">
                {user.name || "Guest"}
              </span>
            </div>

            <nav className="pfMenu">
              {TABS.map((t) => (
                <button
                  type="button"
                  key={t.key}
                  className={`pfMenuBtn ${tab === t.key ? "active" : ""}`}
                  onClick={() => goTab(t.key)}
                >
                  {t.label}
                </button>
              ))}

              <button
                type="button"
                className="pfSignOut"
                onClick={() => setShowLogoutModal(true)}
              >
                <i className="bi bi-box-arrow-right"></i> SIGN OUT
              </button>
            </nav>
          </aside>

          <section className="pfContent">
            {tab === "account" && (
              <>
                <h1 className="pfTitle">My Account</h1>

                <div className="pfCard">
                  <div className="pfCardHead">
                    <h2>Personal Details</h2>

                    {editing ? (
                      <div className="pfBtnGroup">
                        <button
                          type="button"
                          className="pfBtn pfBtnOutline"
                          onClick={cancelEdit}
                        >
                          CANCEL
                        </button>

                        <button
                          type="button"
                          className="pfBtn"
                          onClick={saveProfile}
                        >
                          SAVE
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="pfBtn"
                        onClick={startEdit}
                      >
                        EDIT PROFILE
                      </button>
                    )}
                  </div>

                  <div className="pfForm">
                    <div className="pfField">
                      <label>FULL NAME</label>

                      <input
                        type="text"
                        value={editing ? draft.name : user.name}
                        readOnly={!editing}
                        placeholder="Your name"
                        onChange={(e) =>
                          handleDraft("name", e.target.value)
                        }
                        className={errors.name ? "err" : ""}
                      />

                      {errors.name && <small>{errors.name}</small>}
                    </div>

                    <div className="pfField">
                      <label>EMAIL ADDRESS</label>

                      <input
                        type="email"
                        value={editing ? draft.email : user.email}
                        readOnly={!editing}
                        placeholder="you@example.com"
                        onChange={(e) =>
                          handleDraft("email", e.target.value)
                        }
                        className={errors.email ? "err" : ""}
                      />

                      {errors.email && <small>{errors.email}</small>}
                    </div>

                    <div className="pfField">
                      <label>PHONE NUMBER</label>

                      <input
                        type="tel"
                        value={editing ? draft.phone : user.phone}
                        readOnly={!editing}
                        maxLength={10}
                        placeholder="10 digit number"
                        onChange={(e) =>
                          handleDraft(
                            "phone",
                            e.target.value.replace(/\D/g, "")
                          )
                        }
                        className={errors.phone ? "err" : ""}
                      />

                      {errors.phone && <small>{errors.phone}</small>}
                    </div>

                    <div className="pfField">
                      <label>DATE OF BIRTH</label>

                      <input
                        type={editing ? "date" : "text"}
                        value={
                          editing ? draft.dob : formatDob(user.dob)
                        }
                        readOnly={!editing}
                        max={new Date().toISOString().split("T")[0]}
                        onChange={(e) =>
                          handleDraft("dob", e.target.value)
                        }
                      />
                    </div>

                    <div className="pfField">
                      <label>GENDER</label>

                      {editing ? (
                        <select
                          value={draft.gender}
                          onChange={(e) =>
                            handleDraft("gender", e.target.value)
                          }
                        >
                          <option value="">Not set</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={user.gender || "Not set"}
                          readOnly
                        />
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            {tab === "orders" && (
              <>
                <h1 className="pfTitle">My Orders</h1>

                <div className="pfOrderTabs">
                  {ORDER_TABS.map((t) => (
                    <button
                      type="button"
                      key={t.key}
                      className={`pfOrderTab ${
                        orderTab === t.key ? "active" : ""
                      }`}
                      onClick={() => setOrderTab(t.key)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {visibleOrders.length === 0 ? (
                  <div className="pfEmpty">
                    <i className="bi bi-box-seam"></i>
                    <h3>No {orderTab} orders</h3>

                    <p>
                      {orderTab === "ongoing"
                        ? "You do not have any orders in progress."
                        : `You do not have any ${orderTab} orders.`}
                    </p>

                    <Link to="/" className="pfBtn pfLinkBtn">
                      Continue Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="pfOrders">
                    {visibleOrders.map((o) => {
                      const first = o.items?.[0] ?? {
                        name: "",
                        image: "",
                        price: 0,
                        qty: 0,
                      };

                      const more = (o.items?.length || 1) - 1;
                      const status = o.status || "Pending";

                      return (
                        <article className="pfOrderCard" key={o.id}>
                          <div className="pfOrderImg">
                            <img
                              src={first.image}
                              alt={first.name}
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          </div>

                          <div className="pfOrderBody">
                            <div className="pfOrderHead">
                              <div>
                                <p className="pfOrderId">{o.id}</p>
                                <p className="pfOrderDate">
                                  {formatOrderDate(o.date)}
                                </p>
                              </div>

                              <div className="pfOrderTags">
                                <span
                                  className={`pfTag pfStatus ${status.toLowerCase()}`}
                                >
                                  <span className="pfTagDot"></span>
                                  {status.toUpperCase()}
                                </span>

                                {o.payment && (
                                  <span className="pfTag">
                                    {o.payment}
                                  </span>
                                )}
                              </div>
                            </div>

                            <h3 className="pfOrderName">
                              {first.name}
                              {more > 0 && <small> +{more} more</small>}
                            </h3>

                            <div className="pfOrderFoot">
                              <span className="pfOrderPrice">
                                {formatPrice(o.total)}
                              </span>

                              <button
                                type="button"
                                className="pfBtn pfTrackBtn"
                                onClick={() => setTrackOrder(o)}
                              >
                                Track Detail
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {tab === "addresses" && (
              <>
                <h1 className="pfTitle">Saved Addresses</h1>

                <div className="pfAddrGrid">
                  <button
                    type="button"
                    className="pfAddCard"
                    onClick={openAdd}
                  >
                    <span className="pfAddCircle">+</span>
                    <strong>+ ADD NEW ADDRESS</strong>
                    <small>Establish a new delivery location</small>
                  </button>

                  {addresses.map((a) => (
                    <article className="pfAddr" key={a.id}>
                      <div className="pfSavedAddressHead">
                        <strong>{a.nickname}</strong>
                        {a.isPrimary && <span className="pfPrimaryBadge">PRIMARY</span>}
                      </div>
                      <div className="pfAddrDetails">
                        <p><strong>{a.firstName} {a.lastName}</strong></p>
                        <p>{a.fullAddress}</p>
                        <p>{a.city}, {a.state} - {a.pincode}</p>
                        <p className="pfAddrPhone">Phone: {a.phone}</p>
                      </div>

                      <div className="pfAddrActions">
                        <button
                          type="button"
                          onClick={() => openEdit(a)}
                          aria-label="Edit address"
                        >
                          <i className="bi bi-pencil"></i>
                        </button>

                        <button
                          type="button"
                          className="del"
                          onClick={() => deleteAddress(a.id)}
                          aria-label="Delete address"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      {showForm && (
        <div className="pfAddressScreen">
          <div className="pfAddressScreenInner">
            <button
              type="button"
              className="pfAddressBack"
              onClick={closeForm}
            >
              <i className="bi bi-arrow-left"></i>
              Back to Saved Addresses
            </button>

            <div className="pfAddressPageHeading">
              <span>DELIVERY ADDRESS</span>
              <h1>{editingId ? "Edit Address" : "Add New Address"}</h1>
              <p>Please enter your complete delivery details.</p>
            </div>

            <section className="pfAddressFormCard">
              <div className="pfAddressFormIntro">
                <span className="pfAddressFormIcon">
                  <i className="bi bi-geo-alt"></i>
                </span>
                <div>
                  <strong>Address details</strong>
                  <p>Use a complete and accurate delivery address.</p>
                </div>
              </div>

              <div className="pfForm pfAddressFullForm">
                {ADDRESS_FIELDS.map(({ key, label, type }) => (
                  <div
                    className={`pfField ${key === "fullAddress" ? "pfFull" : ""}`}
                    key={key}
                  >
                    <label htmlFor={`address-${key}`}>{label}</label>

                    {key === "nickname" ? (
                      <select
                        id={`address-${key}`}
                        value={form.nickname}
                        onChange={(e) => handleForm("nickname", e.target.value)}
                        className={formErrors.nickname ? "err" : ""}
                        aria-invalid={!!formErrors.nickname}
                      >
                        <option value="">Select address type</option>
                        <option value="Home">Home</option>
                        <option value="Work">Work</option>
                        <option value="Other">Other</option>
                      </select>
                    ) : type === "textarea" ? (
                      <textarea
                        id={`address-${key}`}
                        rows={4}
                        value={form.fullAddress}
                        placeholder="House number, building, street, area"
                        maxLength={300}
                        onChange={(e) => handleForm("fullAddress", e.target.value)}
                        className={formErrors.fullAddress ? "err" : ""}
                        aria-invalid={!!formErrors.fullAddress}
                      />
                    ) : (
                      <input
                        id={`address-${key}`}
                        type={type}
                        value={form[key] as string}
                        maxLength={key === "phone" ? 10 : key === "pincode" ? 6 : 60}
                        placeholder={
                          key === "phone"
                            ? "10 digit mobile number"
                            : key === "pincode"
                              ? "6 digit PIN code"
                              : label.toLowerCase()
                        }
                        onChange={(e) =>
                          handleForm(
                            key,
                            key === "phone" || key === "pincode"
                              ? e.target.value.replace(/\D/g, "")
                              : e.target.value
                          )
                        }
                        className={formErrors[key] ? "err" : ""}
                        aria-invalid={!!formErrors[key]}
                      />
                    )}

                    {formErrors[key] && (
                      <small className="pfValidationError" role="alert">
                        {formErrors[key]}
                      </small>
                    )}
                  </div>
                ))}

                <label className="pfPrimaryAddress pfFull">
                  <input
                    type="checkbox"
                    checked={form.isPrimary}
                    onChange={(e) => handleForm("isPrimary", e.target.checked)}
                  />
                  <span>Set as primary address</span>
                </label>
              </div>

              <div className="pfAddressFormActions">
                <button
                  type="button"
                  className="pfBtn pfBtnOutline"
                  onClick={closeForm}
                >
                  CANCEL
                </button>

                <button
                  type="button"
                  className="pfBtn"
                  onClick={saveAddress}
                >
                  {editingId ? "UPDATE ADDRESS" : "SAVE ADDRESS"}
                </button>
              </div>
            </section>
          </div>
        </div>
      )}

      {trackOrder && (
        <div
          className="pfModalBack"
          onClick={() => setTrackOrder(null)}
        >
          <div
            className="pfModal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="pfModalClose"
              onClick={() => setTrackOrder(null)}
              aria-label="Close"
            >
              <i className="bi bi-x-lg"></i>
            </button>

            <h3>{trackOrder.id}</h3>

            <p className="pfModalSub">
              Placed on {formatOrderDate(trackOrder.date)}
              {trackOrder.payment ? ` · ${trackOrder.payment}` : ""}
            </p>

            {trackOrder.status === "Cancelled" ? (
              <p className="pfCancelled">
                This order was cancelled.
              </p>
            ) : (
              <ol className="pfTrack">
                {TRACK_STEPS.map((step, i) => (
                  <li
                    key={step}
                    className={
                      i <=
                      TRACK_STEPS.indexOf(
                        trackOrder.status || "Pending"
                      )
                        ? "done"
                        : ""
                    }
                  >
                    <span className="pfTrackDot"></span>
                    <span>{STEP_LABEL[step]}</span>
                  </li>
                ))}
              </ol>
            )}

            <ul className="pfModalItems">
              {(trackOrder.items || []).map((it, i) => (
                <li key={i}>
                  <span>
                    {it.name} × {it.qty}
                  </span>

                  <strong>
                    {formatPrice(it.price * it.qty)}
                  </strong>
                </li>
              ))}
            </ul>

            <div className="pfModalTotal">
              <span>Total</span>
              <strong>{formatPrice(trackOrder.total)}</strong>
            </div>

            {(trackOrder.status || "Pending") === "Pending" && (
              <button
                type="button"
                className="pfBtn pfBtnOutline pfCancelBtn"
                onClick={() => cancelOrder(trackOrder.id)}
              >
                CANCEL ORDER
              </button>
            )}
          </div>
        </div>
      )}

      {showLogoutModal && (
        <div
          className="pfLogoutOverlay"
          onClick={() => setShowLogoutModal(false)}
        >
          <div
            className="pfLogoutModal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pfLogoutIcon">
              <i className="bi bi-exclamation-circle"></i>
            </div>

            <h3>Are you sure you want to log out?</h3>

            <div className="pfLogoutActions">
              <button
                type="button"
                className="pfLogoutCancel"
                onClick={() => setShowLogoutModal(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="pfLogoutConfirm"
                onClick={signOut}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={`pfToast ${toast ? "show" : ""}`}>
        {toast}
      </div>
    </main>
  );
}

export default Profile;
