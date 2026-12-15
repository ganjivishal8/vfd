import React, { useState, useEffect } from 'react';
import { 
  Scissors, 
  Sparkles, 
  Clock, 
  IndianRupee, 
  ShoppingBag, 
  Ruler, 
  Plus, 
  User, 
  CheckCircle2, 
  X, 
  Info, 
  LogOut, 
  Package, 
  Check, 
  FileText, 
  Printer, 
  ShieldCheck, 
  Truck, 
  ArrowRight, 
  Mail, 
  MapPin, 
  HeartHandshake, 
  Tag, 
  AlertCircle,
  Shirt,
  CalendarCheck,
  Edit3
} from 'lucide-react';

const API_BASE = "http://127.0.0.1:8000/api/v1";

const ORDER_STEPS = [
  { id: "ORDER_PLACED", label: "Booking Placed", desc: "Consultation booked" },
  { id: "FABRIC_COLLECTED", label: "Fabric & Sample Picked", desc: "At Workshop" },
  { id: "PRICE_CONFIRMED", label: "Vendor Quote Confirmed", desc: "Tailor finalized specs" },
  { id: "CUTTING_IN_PROGRESS", label: "Pattern Cutting", desc: "Drafting in progress" },
  { id: "STITCHING_IN_PROGRESS", label: "Master Stitching", desc: "Tailoring garment" },
  { id: "TRIAL_READY", label: "Trial Ready", desc: "Ready for trial" },
  { id: "COMPLETED", label: "Delivered", desc: "Completed" }
];

export default function App() {
  // Navigation: 'auth' (Startup Page) -> 'catalog' | 'orders'
  const [activeTab, setActiveTab] = useState("auth");
  const [authMode, setAuthMode] = useState("signup"); // 'signup' | 'login'

  // Daily News & Offers State
  const [offers] = useState([
    { id: 1, tag: "FESTIVE RUSH", text: "Flat 15% OFF on Bridal & Pattu Saree Blouse Stitching | Code: UTSAV15" },
    { id: 2, tag: "DOORSTEP PICKUP", text: "Free fabric collection & sample blouse pickup across the city on orders above ₹1,200" }
  ]);
  const [activeOfferIndex, setActiveOfferIndex] = useState(0);

  // Catalog State
  const [designs, setDesigns] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");

  // User & Session State (Persisted in localStorage)
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem("boutique_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [userMeasurements, setUserMeasurements] = useState([]);
  const [userOrders, setUserOrders] = useState([]);

  // Modals State
  const [isVaultOpen, setIsVaultOpen] = useState(false);
  const [isNewProfileModalOpen, setIsNewProfileModalOpen] = useState(false);
  const [selectedDesignForOrder, setSelectedDesignForOrder] = useState(null);
  const [activeBill, setActiveBill] = useState(null);

  // Auth Form State
  const [authName, setAuthName] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authAddress, setAuthAddress] = useState("");
  const [authError, setAuthError] = useState("");

  // Measurement Fulfillment Mode (The Human Element)
  // 'sample_garment' (Send Best Fitting Blouse) | 'book_specialist' (Home Visit) | 'vault_profile' (Manual Vault)
  const [measurementMode, setMeasurementMode] = useState("sample_garment");
  const [selectedMeasurementId, setSelectedMeasurementId] = useState("");

  // Customization & Dynamic Vendor Pricing Estimates
  const [customizationNotes, setCustomizationNotes] = useState("");
  const [liningRequired, setLiningRequired] = useState(true);
  const [latkanTassels, setLatkanTassels] = useState(false);
  const [cancanPadding, setCancanPadding] = useState(false);
  const [customNecklineNotes, setCustomNecklineNotes] = useState("");

  // Manual Measurement Form State
  const [newMeasurement, setNewMeasurement] = useState({
    profile_name: "",
    garment_type: "Blouse",
    length: "",
    bust: "",
    waist: "",
    hip: "",
    shoulder: "",
    sleeve_length: "",
    front_neck_depth: "",
    back_neck_depth: "",
    special_fit_instructions: ""
  });

  const categories = ["All", "Blouse", "Kurti", "Lehenga", "Anarkali"];

  // Rotate Daily Offers every 6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveOfferIndex((prev) => (prev + 1) % offers.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [offers.length]);

  // Sync active view based on session
  useEffect(() => {
    if (currentUser && currentUser.id) {
      setActiveTab("catalog");
      fetchUserOrders(currentUser.id);
      fetchUserMeasurements(currentUser.id);
    } else {
      setActiveTab("auth");
    }
  }, [currentUser]);

  useEffect(() => {
    fetchCatalog(selectedCategory);
  }, [selectedCategory]);

  const fetchCatalog = async (category) => {
    try {
      const url = category === "All" 
        ? `${API_BASE}/catalog` 
        : `${API_BASE}/catalog?category=${encodeURIComponent(category)}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP error ${response.status}`);
      const data = await response.json();
      setDesigns(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn("Using fallback catalog designs:", err);
      setDesigns([
        {
          id: "c-101",
          title: "Princess Cut Sweetheart Neck Blouse",
          description: "Contemporary padded princess cut blouse with customizable sweetheart neckline and back tassel hooks.",
          category: "Blouse",
          base_stitching_price: 650.0,
          image_url: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80",
          estimated_turnaround_days: 5
        },
        {
          id: "c-102",
          title: "A-Line Straight Cut Office Kurti",
          description: "Casual and formal wear straight-cut kurti with custom side slits and customizable sleeve lengths.",
          category: "Kurti",
          base_stitching_price: 450.0,
          image_url: "https://images.unsplash.com/photo-1596783074918-c84cb06531ca?auto=format&fit=crop&w=600&q=80",
          estimated_turnaround_days: 4
        },
        {
          id: "c-103",
          title: "Flared Umbrella Cut Lehenga Skirt",
          description: "Grand festive flair with customizable cancan lining and drawstring side waist latkans.",
          category: "Lehenga",
          base_stitching_price: 2200.0,
          image_url: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=600&q=80",
          estimated_turnaround_days: 10
        }
      ]);
    }
  };

  // Indian Mobile Validation (Starts with 6-9, strictly 10 digits)
  const validateIndianPhone = (phone) => {
    const cleanPhone = phone.replace(/\D/g, "");
    return /^[6-9]\d{9}$/.test(cleanPhone);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    const cleanPhone = authPhone.replace(/\D/g, "");

    if (!validateIndianPhone(cleanPhone)) {
      setAuthError("Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.");
      return;
    }

    try {
      if (authMode === "login") {
        const res = await fetch(`${API_BASE}/users/by-phone/${cleanPhone}`);
        if (!res.ok) {
          throw new Error("No account found with this phone number. Please click 'New Customer (Sign Up)' to register.");
        }
        const user = await res.json();
        setCurrentUser(user);
        localStorage.setItem("boutique_user", JSON.stringify(user));
        setActiveTab("catalog");
      } else {
        if (!authName.trim()) {
          setAuthError("Please provide your full name.");
          return;
        }
        const res = await fetch(`${API_BASE}/users`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            full_name: authName.trim(),
            phone_number: cleanPhone,
            email: authEmail.trim() || null,
            address: authAddress.trim() || null,
            marketing_opt_in: true
          })
        });
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.detail || "Registration failed. Please check your inputs.");
        }
        const user = await res.json();
        setCurrentUser(user);
        localStorage.setItem("boutique_user", JSON.stringify(user));
        setActiveTab("catalog");
      }
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUserMeasurements([]);
    setUserOrders([]);
    // Clear all auth inputs so the startup page is completely clean for the next user
    setAuthPhone("");
    setAuthName("");
    setAuthEmail("");
    setAuthAddress("");
    setAuthError("");
    localStorage.removeItem("boutique_user");
    setActiveTab("auth");
  };

  const fetchUserMeasurements = async (userId) => {
    try {
      const res = await fetch(`${API_BASE}/measurements/user/${userId}`);
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : [];
        setUserMeasurements(list);
        if (list.length > 0 && !selectedMeasurementId) {
          setSelectedMeasurementId(list[0].id);
        }
      }
    } catch (err) {
      console.warn("Measurement fetch error:", err);
    }
  };

  const fetchUserOrders = async (userId) => {
    try {
      const url = userId ? `${API_BASE}/orders?user_id=${userId}` : `${API_BASE}/orders`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setUserOrders(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.warn("Orders fetch error:", err);
    }
  };

  // Estimate total with dynamic pricing disclaimer
  const calculateEstimatedTotal = () => {
    if (!selectedDesignForOrder) return 0;
    let base = selectedDesignForOrder.base_stitching_price;
    if (liningRequired) base += 150;
    if (latkanTassels) base += 100;
    if (cancanPadding) base += 350;
    const gst = base * 0.05;
    return (base + gst).toFixed(2);
  };

  const handleSaveMeasurement = async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    const payload = {
      user_id: currentUser.id,
      profile_name: newMeasurement.profile_name || `${newMeasurement.garment_type} Fit`,
      garment_type: newMeasurement.garment_type,
      length: newMeasurement.length ? parseFloat(newMeasurement.length) : null,
      bust: newMeasurement.bust ? parseFloat(newMeasurement.bust) : null,
      waist: newMeasurement.waist ? parseFloat(newMeasurement.waist) : null,
      hip: newMeasurement.hip ? parseFloat(newMeasurement.hip) : null,
      shoulder: newMeasurement.shoulder ? parseFloat(newMeasurement.shoulder) : null,
      sleeve_length: newMeasurement.sleeve_length ? parseFloat(newMeasurement.sleeve_length) : null,
      front_neck_depth: newMeasurement.front_neck_depth ? parseFloat(newMeasurement.front_neck_depth) : null,
      back_neck_depth: newMeasurement.back_neck_depth ? parseFloat(newMeasurement.back_neck_depth) : null,
      special_fit_instructions: newMeasurement.special_fit_instructions
    };

    try {
      const res = await fetch(`${API_BASE}/measurements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Could not save profile.");
      await fetchUserMeasurements(currentUser.id);
      setIsNewProfileModalOpen(false);
      alert("Measurement Profile saved to your Vault!");
    } catch (err) {
      alert("Save error: " + err.message);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!currentUser || !selectedDesignForOrder) return;

    // Build human-assisted notes
    const assistedWorkflowNote = measurementMode === "sample_garment"
      ? "[Assisted Measurement]: Client will provide sample-fitting blouse during fabric pickup for Master Tailor cloning."
      : measurementMode === "book_specialist"
      ? "[Assisted Measurement]: Requesting Master Stylist home measurement visit."
      : `[Vault Silhouette]: Using saved profile (${selectedMeasurementId})`;

    const combinedNotes = `${assistedWorkflowNote} | Custom Styling: ${customNecklineNotes || 'Standard cut'} | Additional Notes: ${customizationNotes || 'None'}`;

    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: currentUser.id,
          design_id: selectedDesignForOrder.id,
          measurement_profile_id: selectedMeasurementId || (userMeasurements[0] ? userMeasurements[0].id : "default"),
          fabric_provided_by_client: true,
          customization_notes: combinedNotes,
          lining_required: liningRequired,
          latkan_tassels: latkanTassels,
          cancan_padding: cancanPadding
        })
      });

      if (!res.ok) throw new Error("Failed to place booking request");

      setSelectedDesignForOrder(null);
      setCustomizationNotes("");
      setCustomNecklineNotes("");
      setLiningRequired(true);
      setLatkanTassels(false);
      setCancanPadding(false);

      await fetchUserOrders(currentUser.id);
      setActiveTab("orders");
      alert("Boutique Order & Measurement Request Booked Successfully! The Master Tailor will review your fabric & styling.");
    } catch (err) {
      alert("Order error: " + err.message);
    }
  };

  const handleOpenBill = async (orderId) => {
    const localOrder = userOrders.find(o => o.id === orderId);
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/bill`);
      if (res.ok) {
        const billData = await res.json();
        setActiveBill(billData);
        return;
      }
    } catch (err) {
      console.warn("Falling back to local computation:", err);
    }

    if (localOrder) {
      const total = parseFloat(localOrder.total_amount || 650);
      const subtotal = Number((total / 1.05).toFixed(2));
      const gst = Number((total - subtotal).toFixed(2));
      const base = Number((subtotal * 0.85).toFixed(2));
      const addons = Number((subtotal - base).toFixed(2));

      setActiveBill({
        bill_number: `MS-INV-${localOrder.id.slice(0, 8).toUpperCase()}`,
        order_date: localOrder.created_at || "Today",
        customer: {
          name: currentUser ? currentUser.full_name : "Customer",
          phone: currentUser ? currentUser.phone_number : "N/A"
        },
        garment: {
          title: localOrder.design_title || "Custom Stitching",
          category: localOrder.garment_type || "Garment",
          fit_label: localOrder.fit_label || "Assisted Measurement"
        },
        line_items: [
          { item: `Base Tailoring Labor (${localOrder.garment_type || 'Garment'})`, amount: base },
          { item: "Custom Styling & Add-ons (Vendor Estimated)", amount: addons },
          { item: "Applicable GST (5%)", amount: gst }
        ],
        total_amount: total,
        payment_status: "Pay on Trial / Pickup",
        order_status: localOrder.status || "ORDER_PLACED"
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">

      {/* 1. DYNAMIC DAILY OFFERS & NEWS BANNER */}
      <div className="bg-rose-900 text-white text-xs py-2 px-4 shadow-inner">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="bg-rose-600 font-extrabold text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
              <Tag className="w-3 h-3" />
              {offers[activeOfferIndex].tag}
            </span>
            <p className="truncate text-rose-100 font-medium">
              {offers[activeOfferIndex].text}
            </p>
          </div>
          <span className="hidden md:inline text-[10px] text-rose-300 font-semibold">
            Boutique Concierge: +91 98765 43210 (10 AM - 8 PM)
          </span>
        </div>
      </div>

      {/* 2. TOP NAVIGATION */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur shadow-sm border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div 
            onClick={() => currentUser && setActiveTab("catalog")}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center font-bold shadow-md shadow-rose-200">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight text-slate-900 tracking-tight">Manya-Sutra</h1>
              <p className="text-[11px] text-rose-600 font-semibold tracking-wide uppercase">Bespoke Tailoring & Master Fit</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {currentUser ? (
              <>
                <div className="flex items-center bg-slate-100 p-1 rounded-full text-xs font-semibold mr-1">
                  <button 
                    onClick={() => setActiveTab("catalog")}
                    className={`px-3 py-1.5 rounded-full transition ${activeTab === 'catalog' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    Catalog
                  </button>
                  <button 
                    onClick={() => setActiveTab("orders")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition ${activeTab === 'orders' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span>My Orders ({userOrders.length})</span>
                  </button>
                </div>

                <button 
                  onClick={() => setIsVaultOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 transition border border-rose-200/60"
                >
                  <Ruler className="w-4 h-4 text-rose-600" />
                  <span className="hidden sm:inline">{currentUser?.full_name?.split(" ")[0]}'s Vault</span>
                </button>

                <button
                  onClick={handleLogout}
                  title="Log Out"
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600 text-xs font-semibold transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Exit</span>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => { setAuthMode("login"); setActiveTab("auth"); }}
                  className="text-xs font-bold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg"
                >
                  Sign In
                </button>
                <button 
                  onClick={() => { setAuthMode("signup"); setActiveTab("auth"); }}
                  className="text-xs font-bold bg-rose-600 text-white px-4 py-2 rounded-xl hover:bg-rose-700 transition shadow-sm"
                >
                  Get Started
                </button>
              </div>
            )}
          </div>
        </div>

        {currentUser && activeTab === "catalog" && (
          <div className="max-w-6xl mx-auto px-4 py-2 flex gap-2 overflow-x-auto no-scrollbar border-t border-slate-50">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? "bg-rose-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* 3. MAIN BODY */}
      <main className="flex-1">

        {/* STARTUP / AUTH PAGE */}
        {activeTab === "auth" && (
          <div className="max-w-6xl mx-auto px-4 py-8 lg:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

              {/* Left Column: Brand Story & Value Proposition */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200/60 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                  Premium Boutique Tailoring with Assisted Measurements
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  Flawless Indian Cuts, <br />
                  <span className="text-rose-600">Tailored by Master Artisans.</span>
                </h1>

                <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
                  No tape measurement headaches or boutique queues. Simply select your design, let our master tailors measure your <b>sample garment</b> or request an at-home measurement visit, and track your custom outfit through live milestones.
                </p>

                {/* 3 Core Value Pillars */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
                      <Shirt className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-xs text-slate-900">Sample Garment Pickup</h4>
                    <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                      Send your best-fitting blouse with the fabric. Our master tailor clones the fit perfectly.
                    </p>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
                      <CalendarCheck className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-xs text-slate-900">Vendor Verified Quote</h4>
                    <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                      Tailor inspects fabric & custom work, providing a fair, confirmed price before cutting.
                    </p>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
                      <Clock className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-xs text-slate-900">5-Day Trial Delivery</h4>
                    <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                      Track cutting, stitching, and trial status with real-time digital milestones.
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-5 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Free Alteration Guarantee</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <HeartHandshake className="w-4 h-4 text-emerald-600" />
                    <span>Master Tailor Consultation</span>
                  </div>
                </div>
              </div>

              {/* Right Column: High-Converting Auth Box */}
              <div className="lg:col-span-5">
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl relative">

                  {/* Dual Mode Tab Selector */}
                  <div className="flex bg-slate-100 p-1 rounded-2xl mb-6">
                    <button
                      type="button"
                      onClick={() => { setAuthMode("signup"); setAuthError(""); }}
                      className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
                        authMode === "signup"
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      New Customer (Sign Up)
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAuthMode("login"); setAuthError(""); }}
                      className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
                        authMode === "login"
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      Existing Customer (Login)
                    </button>
                  </div>

                  <div className="mb-4">
                    <h3 className="font-extrabold text-lg text-slate-900">
                      {authMode === "signup" ? "Set Up Your Fitting Profile" : "Access Your Boutique Vault"}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {authMode === "signup"
                        ? "Enter your mobile number to explore catalog styles and request pickups."
                        : "Enter your registered 10-digit mobile number to log in."}
                    </p>
                  </div>

                  {authError && (
                    <div className="p-3 mb-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                      <span>{authError}</span>
                    </div>
                  )}

                  <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                    {authMode === "signup" && (
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                          Full Name *
                        </label>
                        <div className="relative mt-1">
                          <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                          <input 
                            type="text" 
                            required 
                            placeholder="Ananya Sharma" 
                            value={authName}
                            onChange={(e) => setAuthName(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <div className="flex justify-between items-center">
                        <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                          Indian Mobile Number *
                        </label>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {authPhone.replace(/\D/g, "").length}/10 Digits
                        </span>
                      </div>
                      <div className="relative mt-1">
                        <div className="absolute left-3 top-2.5 flex items-center gap-1 text-slate-500 text-xs font-bold border-r pr-1.5 border-slate-200">
                          +91
                        </div>
                        <input 
                          type="tel" 
                          required 
                          maxLength={10}
                          placeholder="9876543210" 
                          value={authPhone}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                            setAuthPhone(val);
                            if (authError) setAuthError("");
                          }}
                          className="w-full pl-14 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 font-mono tracking-wider"
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">Must start with 6, 7, 8, or 9.</p>
                    </div>

                    {authMode === "signup" && (
                      <>
                        <div>
                          <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                            Email (Optional)
                          </label>
                          <div className="relative mt-1">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                            <input 
                              type="email" 
                              placeholder="ananya@example.com" 
                              value={authEmail}
                              onChange={(e) => setAuthEmail(e.target.value)}
                              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                            Address for Fabric & Sample Pickup (Optional)
                          </label>
                          <div className="relative mt-1">
                            <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                            <input 
                              type="text" 
                              placeholder="Flat/House No, Street, City" 
                              value={authAddress}
                              onChange={(e) => setAuthAddress(e.target.value)}
                              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    <button 
                      type="submit" 
                      className="w-full py-3 mt-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition shadow-md shadow-rose-200 flex items-center justify-center gap-2"
                    >
                      <span>{authMode === "signup" ? "Enter Boutique Studio & Catalog" : "Log In to Vault"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* CATALOG VIEW */}
        {activeTab === "catalog" && (
          <div className="max-w-6xl mx-auto px-4 py-6">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Design & Cut Catalog</h2>
                <p className="text-xs text-slate-500">Pick a design, select your preferred measurement method, and request tailor consultation.</p>
              </div>

              {currentUser && (
                <div className="flex items-center gap-2 bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200/60 text-xs">
                  <span className="text-rose-900 font-medium">Customer: <b>{currentUser.full_name}</b> (+91 {currentUser.phone_number})</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {designs.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col group">
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur text-xs font-bold text-slate-800 shadow-sm">
                      {item.category}
                    </span>
                    <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur text-white text-[11px] flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {item.estimated_turnaround_days} Days
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-rose-600 transition">{item.title}</h3>
                      <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{item.description}</p>
                    </div>

                    <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Base Tailoring</span>
                        <span className="text-lg font-black text-slate-900 flex items-center">
                          <IndianRupee className="w-4 h-4" />{item.base_stitching_price}
                        </span>
                      </div>
                      <button 
                        onClick={() => setSelectedDesignForOrder(item)}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition shadow-sm"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        Customize & Book
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORDERS VIEW */}
        {activeTab === "orders" && (
          <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Your Stitching Orders & Quotes</h2>
                <p className="text-xs text-slate-500">Live progress tracking, master tailor quotes, and printable digital tax invoices.</p>
              </div>
              <button 
                onClick={() => setActiveTab("catalog")}
                className="text-xs font-bold px-3 py-1.5 bg-rose-50 text-rose-700 rounded-xl hover:bg-rose-100 transition"
              >
                + Book Another Outfit
              </button>
            </div>

            {userOrders.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl text-center border border-slate-200">
                <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="font-bold text-slate-800">No active bookings yet</h3>
                <p className="text-xs text-slate-500 mt-1 mb-4">Choose a silhouette and schedule your fabric pickup!</p>
                <button onClick={() => setActiveTab("catalog")} className="px-4 py-2 bg-rose-600 text-white font-bold text-xs rounded-xl shadow-sm">
                  Browse Catalog
                </button>
              </div>
            ) : (
              userOrders.map((order) => {
                const activeIndex = ORDER_STEPS.findIndex(s => s.id === order.status);
                return (
                  <div key={order.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-4 bg-slate-50 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img src={order.design_image || "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=100"} alt="" className="w-12 h-12 rounded-xl object-cover border border-slate-200" />
                        <div>
                          <h4 className="font-bold text-sm text-slate-900">{order.design_title}</h4>
                          <p className="text-xs text-slate-500">Method: <span className="font-semibold text-slate-700">{order.fit_label}</span> • {order.created_at}</p>
                          {order.customization_notes && (
                            <p className="text-[11px] text-rose-700 font-medium truncate max-w-md mt-0.5">
                              {order.customization_notes}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenBill(order.id)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-200/80 text-slate-800 hover:bg-slate-300 text-xs font-bold transition"
                        >
                          <FileText className="w-3.5 h-3.5 text-rose-600" />
                          <span>View Invoice & Quote</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="grid grid-cols-2 md:grid-cols-7 gap-2">
                        {ORDER_STEPS.map((step, idx) => {
                          const isDone = idx <= activeIndex;
                          const isCurrent = idx === activeIndex;
                          return (
                            <div key={step.id} className="flex flex-col items-center text-center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs mb-2 ${
                                isCurrent ? "bg-rose-600 text-white ring-4 ring-rose-100 scale-105" : isDone ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-400"
                              }`}>
                                {isDone ? "✓" : idx + 1}
                              </div>
                              <span className={`text-[10px] font-bold ${isCurrent ? 'text-rose-600' : isDone ? 'text-slate-800' : 'text-slate-400'}`}>
                                {step.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>

      {/* ORDER BOOKING & CUSTOMIZATION MODAL (WITH ASSISTED MEASUREMENT & VENDOR PRICING) */}
      {selectedDesignForOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Scissors className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-sm text-slate-900">Customization & Measurement Consultation</h3>
              </div>
              <button onClick={() => setSelectedDesignForOrder(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <form onSubmit={handlePlaceOrder} className="p-5 space-y-4 overflow-y-auto">
              {/* Garment Header Card */}
              <div className="flex items-center justify-between p-3 bg-rose-50/50 rounded-xl border border-rose-100">
                <div>
                  <h4 className="font-bold text-xs text-slate-900">{selectedDesignForOrder.title}</h4>
                  <p className="text-[11px] text-slate-500">Base Labor: ₹{selectedDesignForOrder.base_stitching_price}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Estimated Quote</span>
                  <span className="text-sm font-black text-rose-600">₹{calculateEstimatedTotal()}*</span>
                </div>
              </div>

              {/* SECTION 1: THE HUMAN ELEMENT (MEASUREMENT FULFILLMENT METHOD) */}
              <div>
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
                  Step 1: Choose Your Fitting Method *
                </label>
                <div className="space-y-2">
                  <label 
                    onClick={() => setMeasurementMode("sample_garment")}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                      measurementMode === "sample_garment" 
                        ? "border-rose-600 bg-rose-50/40 ring-1 ring-rose-500" 
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <Shirt className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">Send a Best-Fitting Sample Blouse / Garment</span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">Recommended</span>
                      </div>
                      <p className="text-slate-500 mt-0.5 text-[11px]">
                        Our delivery partner picks up your sample garment with your fabric. The Master Tailor measures and duplicates the fit perfectly.
                      </p>
                    </div>
                  </label>

                  <label 
                    onClick={() => setMeasurementMode("book_specialist")}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                      measurementMode === "book_specialist" 
                        ? "border-rose-600 bg-rose-50/40 ring-1 ring-rose-500" 
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <CalendarCheck className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 text-xs">
                      <span className="font-bold text-slate-900">Request Master Stylist Home Visit</span>
                      <p className="text-slate-500 mt-0.5 text-[11px]">
                        A dedicated boutique specialist visits your address with swatches, takes 15+ body points, and finalizes cuts in person.
                      </p>
                    </div>
                  </label>

                  <label 
                    onClick={() => setMeasurementMode("vault_profile")}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                      measurementMode === "vault_profile" 
                        ? "border-rose-600 bg-rose-50/40 ring-1 ring-rose-500" 
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <Ruler className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 text-xs">
                      <span className="font-bold text-slate-900">Use Saved Digital Vault Profile</span>
                      <p className="text-slate-500 mt-0.5 text-[11px]">
                        Select from your verified tape measurements previously saved in your vault.
                      </p>
                    </div>
                  </label>
                </div>

                {measurementMode === "vault_profile" && (
                  <div className="mt-3">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Select Vault Silhouette</label>
                    {userMeasurements.length === 0 ? (
                      <p className="text-xs text-rose-600 mt-1">No profiles found. Please pick "Send Sample Garment" or add one to Vault.</p>
                    ) : (
                      <select 
                        value={selectedMeasurementId}
                        onChange={(e) => setSelectedMeasurementId(e.target.value)}
                        className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                      >
                        {userMeasurements.map((fit) => (
                          <option key={fit.id} value={fit.id}>{fit.profile_name} ({fit.garment_type})</option>
                        ))}
                      </select>
                    )}
                  </div>
                )}
              </div>

              {/* SECTION 2: DYNAMIC CUSTOMIZATION & VENDOR QUOTATION */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                    Step 2: Customization & Finishing Add-ons
                  </label>
                  <span className="text-[10px] text-slate-400 italic">*Prices confirmed by tailor</span>
                </div>

                <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-slate-700 font-medium">Attach Pure Cotton Lining</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 font-semibold">+₹150 (Est.)</span>
                      <input type="checkbox" checked={liningRequired} onChange={(e) => setLiningRequired(e.target.checked)} className="rounded text-rose-600" />
                    </div>
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-slate-700 font-medium">Designer Latkans / Tassels & Back Dori</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 font-semibold">+₹100 (Est.)</span>
                      <input type="checkbox" checked={latkanTassels} onChange={(e) => setLatkanTassels(e.target.checked)} className="rounded text-rose-600" />
                    </div>
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-slate-700 font-medium">Cancan Flare Net Padding (for Lehengas)</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 font-semibold">+₹350 (Est.)</span>
                      <input type="checkbox" checked={cancanPadding} onChange={(e) => setCancanPadding(e.target.checked)} className="rounded text-rose-600" />
                    </div>
                  </label>
                </div>
              </div>

              {/* SECTION 3: SPECIFIC CUT & TAILOR INSTRUCTIONS */}
              <div>
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                  Neckline & Sleeve Preference (Optional)
                </label>
                <input 
                  type="text"
                  placeholder="e.g., Deep sweetheart front, potli buttons on back, elbow sleeves"
                  value={customNecklineNotes}
                  onChange={(e) => setCustomNecklineNotes(e.target.value)}
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                  Special Tailoring Notes / Fabric Details
                </label>
                <textarea 
                  rows="2"
                  placeholder="e.g., Fabric is pure Kanjeevaram silk with zari border. Leave 2-inch margin inside."
                  value={customizationNotes}
                  onChange={(e) => setCustomizationNotes(e.target.value)}
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200"
                ></textarea>
              </div>

              {/* Vendor Quote Transparency Disclaimer */}
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/60 text-amber-800 text-[11px] flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <p>
                  <b>Vendor Fair-Pricing Guarantee:</b> Add-on charges shown are standard estimates. Once our master tailor inspects your fabric and embroidery intricacy, the final itemized quote will be updated on your bill before cutting begins.
                </p>
              </div>

              <button 
                type="submit" 
                className="w-full py-3 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 transition shadow-md shadow-rose-200 flex items-center justify-center gap-1.5"
              >
                <span>Book Fabric Pickup & Tailor Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* DIGITAL TAX INVOICE MODAL */}
      {activeBill && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-sm text-slate-900">Digital Tax Invoice & Vendor Quote</h3>
              </div>
              <button onClick={() => setActiveBill(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <div className="p-6 space-y-5 bg-white text-slate-800" id="printable-bill">
              <div className="flex justify-between items-start border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-xl font-black text-rose-600 tracking-tight">Manya-Sutra</h2>
                  <p className="text-xs text-slate-500">Bespoke Tailoring & Designer Studio</p>
                  <p className="text-[11px] text-slate-400 mt-1">GSTIN: 36AAACM1234F1Z5</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold bg-slate-100 px-2 py-1 rounded text-slate-700 block">
                    {activeBill.bill_number}
                  </span>
                  <p className="text-[11px] text-slate-500 mt-1">Date: {activeBill.order_date}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-3 rounded-xl">
                <div>
                  <span className="text-slate-400 uppercase font-bold text-[10px]">Billed To:</span>
                  <p className="font-bold text-slate-900 mt-0.5">{activeBill.customer.name}</p>
                  <p className="text-slate-500">Phone: {activeBill.customer.phone}</p>
                </div>
                <div>
                  <span className="text-slate-400 uppercase font-bold text-[10px]">Garment Details:</span>
                  <p className="font-bold text-slate-900 mt-0.5">{activeBill.garment.title}</p>
                  <p className="text-slate-500">Fitting: {activeBill.garment.fit_label}</p>
                </div>
              </div>

              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 text-left font-bold uppercase text-[10px]">
                    <th className="py-2">Description</th>
                    <th className="py-2 text-right">Amount (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeBill.line_items.map((line, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 text-slate-700">{line.item}</td>
                      <td className="py-2.5 text-right font-medium text-slate-900">₹{Number(line.amount).toFixed(2)}</td>
                    </tr>
                  ))}
                  <tr className="border-t-2 border-slate-200 font-bold text-sm">
                    <td className="pt-3 text-slate-900">Total Payable</td>
                    <td className="pt-3 text-right text-rose-600 font-black">₹{Number(activeBill.total_amount).toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 text-slate-500">
                <span>Payment: <b>{activeBill.payment_status}</b></span>
                <span>Stage: <b>{activeBill.order_status}</b></span>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex gap-2">
              <button 
                onClick={() => window.print()} 
                className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition flex items-center justify-center gap-1.5 shadow"
              >
                <Printer className="w-4 h-4" />
                <span>Print Invoice</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MEASUREMENT VAULT SLIDE-OVER */}
      {isVaultOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Ruler className="w-5 h-5 text-rose-600" />
                <h2 className="font-bold text-base text-slate-900">Digital Measurement Vault</h2>
              </div>
              <button onClick={() => setIsVaultOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <p className="text-xs font-bold text-slate-900">{currentUser?.full_name || "Customer"}</p>
                  <p className="text-[11px] text-slate-500">+91 {currentUser?.phone_number || ""}</p>
                </div>
                <button onClick={handleLogout} className="text-[11px] text-rose-600 font-semibold hover:underline">
                  Switch Account
                </button>
              </div>

              <div className="bg-rose-50/70 p-3 rounded-xl border border-rose-100 text-xs text-rose-900 space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <Shirt className="w-4 h-4 text-rose-600" />
                  <span>Master Tailor Cloned Fits</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  When you send a sample blouse during an order, our master tailor records your exact dimensions here for future one-click orders.
                </p>
              </div>

              <button 
                onClick={() => setIsNewProfileModalOpen(true)} 
                className="w-full py-2.5 bg-rose-50 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 hover:bg-rose-100 transition flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Manually Record Tape Measurement</span>
              </button>

              {(!userMeasurements || userMeasurements.length === 0) ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                  <Ruler className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  No manual fits saved yet. You can either enter tape dimensions above, or simply choose "Send Sample Blouse" when placing your first order!
                </div>
              ) : (
                userMeasurements.map((m) => (
                  <div key={m.id} className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-sm text-xs space-y-1.5">
                    <div className="flex justify-between items-center">
                      <p className="font-bold text-slate-900">{m.profile_name}</p>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700">
                        {m.garment_type}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1 text-[11px] text-slate-600 pt-1">
                      <span>Bust: <b>{m.bust || '-'}"</b></span>
                      <span>Waist: <b>{m.waist || '-'}"</b></span>
                      <span>Length: <b>{m.length || '-'}"</b></span>
                      <span>Shoulder: <b>{m.shoulder || '-'}"</b></span>
                      <span>Sleeve: <b>{m.sleeve_length || '-'}"</b></span>
                      <span>Hip: <b>{m.hip || '-'}"</b></span>
                    </div>
                    {m.special_fit_instructions && (
                      <p className="text-[10px] text-slate-400 italic pt-1 border-t border-slate-100">
                        Note: {m.special_fit_instructions}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ADD MANUAL MEASUREMENT FIT MODAL */}
      {isNewProfileModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Scissors className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-sm text-slate-900">Record Tape Measurement Profile</h3>
              </div>
              <button onClick={() => setIsNewProfileModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSaveMeasurement} className="p-5 overflow-y-auto space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 uppercase">Profile Label</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g., Deep Sweetheart Fit" 
                    value={newMeasurement.profile_name}
                    onChange={(e) => setNewMeasurement({...newMeasurement, profile_name: e.target.value})}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 uppercase">Garment Silhouette</label>
                  <select 
                    value={newMeasurement.garment_type}
                    onChange={(e) => setNewMeasurement({...newMeasurement, garment_type: e.target.value})}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                  >
                    <option value="Blouse">Blouse</option>
                    <option value="Kurti">Kurti</option>
                    <option value="Lehenga">Lehenga</option>
                    <option value="Anarkali">Anarkali</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Bust (in)</label>
                  <input 
                    type="number" step="0.5" placeholder="e.g., 34"
                    value={newMeasurement.bust}
                    onChange={(e) => setNewMeasurement({...newMeasurement, bust: e.target.value})}
                    className="w-full mt-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Waist (in)</label>
                  <input 
                    type="number" step="0.5" placeholder="e.g., 28"
                    value={newMeasurement.waist}
                    onChange={(e) => setNewMeasurement({...newMeasurement, waist: e.target.value})}
                    className="w-full mt-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Hip (in)</label>
                  <input 
                    type="number" step="0.5" placeholder="e.g., 38"
                    value={newMeasurement.hip}
                    onChange={(e) => setNewMeasurement({...newMeasurement, hip: e.target.value})}
                    className="w-full mt-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Shoulder (in)</label>
                  <input 
                    type="number" step="0.5" placeholder="e.g., 14.5"
                    value={newMeasurement.shoulder}
                    onChange={(e) => setNewMeasurement({...newMeasurement, shoulder: e.target.value})}
                    className="w-full mt-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Length (in)</label>
                  <input 
                    type="number" step="0.5" placeholder="e.g., 14"
                    value={newMeasurement.length}
                    onChange={(e) => setNewMeasurement({...newMeasurement, length: e.target.value})}
                    className="w-full mt-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Sleeve (in)</label>
                  <input 
                    type="number" step="0.5" placeholder="e.g., 10"
                    value={newMeasurement.sleeve_length}
                    onChange={(e) => setNewMeasurement({...newMeasurement, sleeve_length: e.target.value})}
                    className="w-full mt-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 uppercase">Special Instructions</label>
                <textarea 
                  rows="2"
                  placeholder="e.g., Keep armhole 0.5 inch looser"
                  value={newMeasurement.special_fit_instructions}
                  onChange={(e) => setNewMeasurement({...newMeasurement, special_fit_instructions: e.target.value})}
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200"
                ></textarea>
              </div>

              <button 
                type="submit" 
                className="w-full py-2.5 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 transition"
              >
                Save Measurement to Vault
              </button>
            </form>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-100 py-6 text-center text-xs text-slate-400">
        <p>© 2025 Manya-Sutra (VFD) Boutique Platform. All rights reserved.</p>
      </footer>
    </div>
  );
}
