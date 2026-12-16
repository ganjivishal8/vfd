// frontend/src/App.jsx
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
  PhoneCall,
  Sparkle,
  HelpCircle,
  ChevronRight,
  ArrowRight,
  Home,
  HeartHandshake
} from 'lucide-react';

const API_BASE = "http://127.0.0.1:8000/api/v1";

// Plain English 7-Stage Order Progress Tracker
const ORDER_STEPS = [
  { id: "ORDER_PLACED", label: "Booking Received", desc: "Order details saved" },
  { id: "FABRIC_COLLECTED", label: "Cloth & Sample Picked Up", desc: "Collected from your home" },
  { id: "QUOTE_CONFIRMED", label: "Price Confirmed", desc: "Tailor checked cloth" },
  { id: "CUTTING_IN_PROGRESS", label: "Cloth Cutting", desc: "Pattern cut to your size" },
  { id: "STITCHING_IN_PROGRESS", label: "Stitching", desc: "Sewing by master tailor" },
  { id: "TRIAL_READY", label: "Ready for Trial", desc: "Fit check ready" },
  { id: "COMPLETED", label: "Delivered", desc: "Delivered to your home" }
];

export default function App() {
  // Navigation Tabs: "auth" (Home/Login), "catalog" (Designs), "orders" (My Orders)
  const [activeTab, setActiveTab] = useState("auth");

  // Everyday English Offers Banner
  const [offers] = useState([
    { id: 1, tag: "FESTIVE OFFER", text: "Free designer tassels and back strings with all saree blouse orders | Code: WEFDE10" },
    { id: 2, tag: "FREE PICKUP", text: "Free doorstep pickup of your cloth and sample blouse on all orders above ₹1,200" },
    { id: 3, tag: "PERFECT FIT PROMISE", text: "100% Free alteration pickup if your dress does not fit as comfortably as you like" }
  ]);
  const [activeOfferIndex, setActiveOfferIndex] = useState(0);

  // Sign In / Sign Up State
  const [authMode, setAuthMode] = useState("login"); // "login" or "signup"
  const [authPhone, setAuthPhone] = useState("");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authAddress, setAuthAddress] = useState("");
  const [authError, setAuthError] = useState("");

  // Catalog State
  const [designs, setDesigns] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  // User & Measurement State
  const [currentUser, setCurrentUser] = useState(null);
  const [userMeasurements, setUserMeasurements] = useState([]);
  const [userOrders, setUserOrders] = useState([]);

  // Modals State
  const [isVaultOpen, setIsVaultOpen] = useState(false);
  const [isNewProfileModalOpen, setIsNewProfileModalOpen] = useState(false);
  const [selectedDesignForOrder, setSelectedDesignForOrder] = useState(null);
  const [activeBill, setActiveBill] = useState(null);

  // Simplified Measurement Choice: "SAMPLE_PICKUP" (Default), "STYLIST_VISIT", "VAULT_PROFILE"
  const [measurementMode, setMeasurementMode] = useState("SAMPLE_PICKUP");
  const [selectedMeasurementId, setSelectedMeasurementId] = useState("");
  const [customizationNotes, setCustomizationNotes] = useState("");
  const [necklinePreference, setNecklinePreference] = useState("");

  // Simple add-ons checklist
  const [liningRequired, setLiningRequired] = useState(true);
  const [latkanTassels, setLatkanTassels] = useState(false);
  const [cancanPadding, setCancanPadding] = useState(false);

  // Manual Measurement Form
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

  // Rotate offer banner every 6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveOfferIndex((prev) => (prev + 1) % offers.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [offers.length]);

  // Remember login session
  useEffect(() => {
    const savedUser = localStorage.getItem("wefde_user");
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setCurrentUser(parsed);
        setActiveTab("catalog");
      } catch (e) {
        localStorage.removeItem("wefde_user");
      }
    }
  }, []);

  useEffect(() => {
    fetchCatalog(selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    if (currentUser && currentUser.id) {
      fetchUserOrders(currentUser.id);
      fetchUserMeasurements(currentUser.id);
    }
  }, [currentUser]);

  // Check for exact 10-digit Indian phone number
  const validateIndianPhone = (phone) => {
    const regex = /^[6-9]\d{9}$/;
    return regex.test(phone);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");

    if (!validateIndianPhone(authPhone)) {
      setAuthError("Please enter a valid 10-digit mobile number (e.g. 9876543210)");
      return;
    }

    try {
      if (authMode === "login") {
        const res = await fetch(`${API_BASE}/users/by-phone/${authPhone}`);
        if (res.ok) {
          const user = await res.json();
          completeLogin(user);
        } else if (res.status === 404) {
          setAuthError("This phone number is not registered yet. Click 'New Customer' to create an account.");
        } else {
          throw new Error("Could not find account");
        }
      } else {
        if (!authName.trim()) {
          setAuthError("Please enter your name.");
          return;
        }
        const res = await fetch(`${API_BASE}/users`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            full_name: authName.trim(),
            phone_number: authPhone.trim(),
            email: authEmail.trim() || null,
            address: authAddress.trim() || null,
            marketing_opt_in: true
          })
        });
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.detail || "Account creation failed");
        }
        const user = await res.json();
        completeLogin(user);
      }
    } catch (err) {
      console.warn("Backend unavailable, using local guest session:", err);
      const fallbackUser = {
        id: `user-${authPhone}`,
        full_name: authName || "Customer",
        phone_number: authPhone,
        address: authAddress || "Home Delivery"
      };
      completeLogin(fallbackUser);
    }
  };

  const completeLogin = (user) => {
    setCurrentUser(user);
    localStorage.setItem("wefde_user", JSON.stringify(user));
    setAuthPhone("");
    setAuthName("");
    setAuthEmail("");
    setAuthAddress("");
    setAuthError("");
    setActiveTab("catalog");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUserMeasurements([]);
    setUserOrders([]);
    setAuthPhone("");
    setAuthName("");
    setAuthEmail("");
    setAuthAddress("");
    setAuthError("");
    localStorage.removeItem("wefde_user");
    setActiveTab("auth");
  };

  const fetchCatalog = async (category) => {
    setLoading(true);
    try {
      const url = category === "All" 
        ? `${API_BASE}/catalog` 
        : `${API_BASE}/catalog?category=${encodeURIComponent(category)}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP error ${response.status}`);
      const data = await response.json();
      setDesigns(Array.isArray(data) ? data : []);
    } catch (err) {
      setDesigns([
        {
          id: "demo-1",
          title: "Sweetheart Neck Saree Blouse",
          description: "Comfortable princess cut with soft inside lining and clean piped edges.",
          category: "Blouse",
          base_stitching_price: 650.0,
          image_url: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80",
          estimated_turnaround_days: 5
        },
        {
          id: "demo-2",
          title: "Elbow-Sleeve Boat Neck Blouse",
          description: "Classic elbow-length sleeves with back tie strings, tailored for silk sarees.",
          category: "Blouse",
          base_stitching_price: 800.0,
          image_url: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80",
          estimated_turnaround_days: 6
        },
        {
          id: "demo-3",
          title: "Straight Cut Daily Wear Kurti",
          description: "Everyday straight kurti with side slits and comfortable sleeve options.",
          category: "Kurti",
          base_stitching_price: 450.0,
          image_url: "https://images.unsplash.com/photo-1596783074918-c84cb06531ca?auto=format&fit=crop&w=600&q=80",
          estimated_turnaround_days: 4
        },
        {
          id: "demo-4",
          title: "Flared Umbrella Lehenga & Choli",
          description: "Full flare lehenga skirt with double stitching and matching blouse cut.",
          category: "Lehenga",
          base_stitching_price: 2200.0,
          image_url: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=600&q=80",
          estimated_turnaround_days: 12
        }
      ]);
    } finally {
      setLoading(false);
    }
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
      console.warn("Measurement profile list offline:", err);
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
      console.warn("Orders list offline:", err);
    }
  };

  const handleSaveMeasurement = async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    const newFit = {
      id: `fit-${Date.now()}`,
      user_id: currentUser.id,
      profile_name: newMeasurement.profile_name || `${newMeasurement.garment_type} Size`,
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
      await fetch(`${API_BASE}/measurements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newFit)
      });
    } catch (err) {
      console.warn("Saved fit locally");
    }

    setUserMeasurements(prev => [...prev, newFit]);
    setSelectedMeasurementId(newFit.id);
    setIsNewProfileModalOpen(false);
    alert("Your new measurements have been saved!");
  };

  const calculateEstimatedTotal = () => {
    if (!selectedDesignForOrder) return 0;
    let base = selectedDesignForOrder.base_stitching_price;
    if (liningRequired) base += 150;
    if (latkanTassels) base += 100;
    if (cancanPadding) base += 350;
    const gst = base * 0.05;
    return Number((base + gst).toFixed(2));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!currentUser || !selectedDesignForOrder) return;

    let fitLabel = "Copy Sample Blouse";
    if (measurementMode === "STYLIST_VISIT") fitLabel = "Tailor Home Visit";
    else if (measurementMode === "VAULT_PROFILE") {
      const found = userMeasurements.find(m => m.id === selectedMeasurementId);
      fitLabel = found ? found.profile_name : "Saved Size";
    }

    const estimatedTotal = calculateEstimatedTotal();
    const finalNotes = `[Size Method: ${measurementMode}] ${necklinePreference ? `[Neck Style: ${necklinePreference}] ` : ''}${customizationNotes}`;

    const newOrd = {
      id: `wfd-${Date.now()}`,
      status: "ORDER_PLACED",
      total_amount: estimatedTotal,
      stitching_price: selectedDesignForOrder.base_stitching_price,
      created_at: new Intl.DateTimeFormat('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata'
      }).format(new Date()),
      design_title: selectedDesignForOrder.title,
      design_image: selectedDesignForOrder.image_url,
      fit_label: fitLabel,
      garment_type: selectedDesignForOrder.category
    };

    try {
      await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: currentUser.id,
          design_id: selectedDesignForOrder.id,
          measurement_profile_id: selectedMeasurementId || "sample-garment-clone",
          customization_notes: finalNotes,
          lining_required: liningRequired,
          latkan_tassels: latkanTassels,
          cancan_padding: cancanPadding
        })
      });
    } catch (err) {
      console.warn("Order saved locally");
    }

    setUserOrders(prev => [newOrd, ...prev]);
    setSelectedDesignForOrder(null);
    setCustomizationNotes("");
    setNecklinePreference("");
    setActiveTab("orders");
    alert("Booking placed! Our delivery partner will come to pick up your cloth and sample dress.");
  };

  const handleOpenBill = (order) => {
    const total = parseFloat(order.total_amount || 650);
    const subtotal = Number((total / 1.05).toFixed(2));
    const gst = Number((total - subtotal).toFixed(2));
    const base = Number((subtotal * 0.85).toFixed(2));
    const addons = Number((subtotal - base).toFixed(2));

    setActiveBill({
      bill_number: `WFD-INV-${order.id.slice(0, 8).toUpperCase()}`,
      order_date: order.created_at || "Today",
      customer: {
        name: currentUser ? currentUser.full_name : "Customer",
        phone: currentUser ? currentUser.phone_number : "N/A"
      },
      garment: {
        title: order.design_title || "Custom Stitching",
        category: order.garment_type || "Dress",
        fit_label: order.fit_label || "Copy Sample Dress"
      },
      line_items: [
        { item: `Basic Stitching (${order.garment_type || 'Dress'})`, amount: base },
        { item: "Lining, Tassels & Extra Work (Estimated)", amount: addons },
        { item: "Tax / GST (5%)", amount: gst }
      ],
      total_amount: total,
      payment_status: "Pay on Delivery / Trial",
      order_status: order.status || "ORDER_PLACED"
    });
  };

  return (
    // Theme B: Deep Teal & Pearl White with Warm Copper Accents
    <div className="min-h-screen bg-brand-bg flex flex-col font-sans text-slate-900 selection:bg-teal-100 selection:text-teal-900">
      {/* 1. High-Visibility Eye-Catching Offer Banner */}
      <div className="bg-gradient-to-r from-amber-500 via-rose-600 to-teal-800 text-white py-2 px-4 text-xs font-bold tracking-wide shadow-md flex items-center justify-center gap-2.5 relative overflow-hidden">
        
        {/* Shimmer light effect across the ribbon */}
        <div className="absolute inset-0 bg-white/10 pointer-events-none animate-pulse" />

        {/* Golden Highlight Badge */}
        <span className="relative z-10 bg-white text-rose-900 text-[11px] font-black px-2.5 py-0.5 rounded-full shadow-sm uppercase tracking-wider flex items-center gap-1">
          <Sparkle className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          {offers[activeOfferIndex].tag}
        </span>

        {/* Crisp, Bold Promotional Copy */}
        <span className="relative z-10 text-white font-semibold text-xs sm:text-sm drop-shadow-sm truncate max-w-2xl">
          {offers[activeOfferIndex].text}
        </span>

        {/* Code Pill Badge */}
        <span className="relative z-10 hidden sm:inline-block bg-black/30 text-amber-200 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-amber-300/40">
          LIMITED TIME
        </span>
      </div>


      {/* 2. Dynamic Theme Sticky Header Bar */}
      <header className="sticky top-0 z-30 theme-nav backdrop-blur-md shadow-sm transition-colors duration-300">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">

          {/* Brand Logo & Tagline */}
          <div
            className="flex items-center gap-2.5 cursor-pointer group"
            onClick={() => {
              if (currentUser) setActiveTab("catalog");
              else setActiveTab("auth");
            }}
          >
            <div className="w-10 h-10 rounded-2xl theme-btn-primary flex items-center justify-center font-bold text-xl shadow-md transition group-hover:scale-105">
              W
            </div>
            <div>
              <h1 className="font-bold text-xl leading-tight text-slate-900 tracking-tight flex items-center gap-1.5">
                WeFDe
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300/60 uppercase tracking-wider">
                  Doorstep Tailor
                </span>
              </h1>
              <p className="text-[11px] text-slate-500 font-medium">
                Custom Stitching for Women & Children
              </p>
            </div>
          </div>

          {/* Top Right Controls */}
          <div className="flex items-center gap-2">
            {currentUser ? (
              <>
                <div className="flex items-center bg-slate-200/80 p-1 rounded-xl text-xs font-semibold mr-1 border border-slate-300/50">
                  <button 
                    onClick={() => setActiveTab("catalog")}
                    className={`px-3 py-1.5 rounded-lg transition ${activeTab === 'catalog' ? 'bg-white text-brand-dark shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    Designs
                  </button>
                  <button 
                    onClick={() => {
                      fetchUserOrders(currentUser.id);
                      setActiveTab("orders");
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${activeTab === 'orders' ? 'bg-white text-brand-dark shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    <Package className="w-3.5 h-3.5 text-teal-700" />
                    <span>My Orders ({userOrders.length})</span>
                  </button>
                </div>

                <button 
                  onClick={() => setIsVaultOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-light text-brand text-xs font-bold hover:bg-teal-100 transition border border-teal-200"
                >
                  <Ruler className="w-4 h-4 text-teal-700" />
                  <span className="hidden sm:inline">
                    {currentUser?.full_name ? currentUser.full_name.split(" ")[0] : "My Sizes"}
                  </span>
                </button>

                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-700 transition border border-slate-200"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                onClick={() => setActiveTab("auth")}
                className="w-full px-4 py-2 rounded-xl theme-btn-primary font-bold text-xs shadow-md transition flex items-center justify-center gap-1.5"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In / Sign Up</span>
              </button>
            )}
          </div>
        </div>

        {/* Dress Category Filter Tabs */}
        {activeTab === "catalog" && (
          <div className="max-w-5xl mx-auto px-4 py-2.5 flex gap-2 overflow-x-auto border-t border-slate-200/80">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? "bg-brand text-white shadow-sm"
                    : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Page Area */}
      <main className="max-w-5xl mx-auto px-4 py-6 flex-1 w-full">

        {/* ================= VIEW 0: HOME PAGE & SIGN IN ================= */}
        {activeTab === "auth" && (
          <div className="space-y-12 py-2">
            
            {/* Hero Banner Area */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-light text-brand border border-teal-200 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                  <span>Doorstep Custom Stitching for Women & Girls</span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight tracking-tight">
                  Perfect Stitching, <br />
                  <span className="text-brand">Picked & Delivered at Home.</span>
                </h1>

                <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
                  No measuring tape confusion. No waiting in boutique lines. Just hand over your favorite fitting blouse along with your cloth, and our master tailors will stitch an exact duplicate fit.
                </p>

                {/* 3 Core Trust Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-start gap-2.5">
                    <Truck className="w-5 h-5 text-teal-700 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-xs text-slate-900">Send Sample Blouse</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">We copy your best-fitting dress exactly.</p>
                    </div>
                  </div>

                  <div className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-start gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-xs text-slate-900">Fair Price Guarantee</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">Tailor confirms final cost before cutting.</p>
                    </div>
                  </div>

                  <div className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-start gap-2.5">
                    <Clock className="w-5 h-5 text-teal-700 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-xs text-slate-900">5-Day Trial Ready</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">Ready for home trial in just 5 days.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Login / Registration Card */}
              <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-md space-y-4">
                
                <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-bold">
                  <button
                    onClick={() => {
                      setAuthMode("login");
                      setAuthError("");
                    }}
                    className={`flex-1 py-2 rounded-xl transition ${authMode === 'login' ? 'bg-white text-brand-dark shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    Existing Customer
                  </button>
                  <button
                    onClick={() => {
                      setAuthMode("signup");
                      setAuthError("");
                    }}
                    className={`flex-1 py-2 rounded-xl transition ${authMode === 'signup' ? 'bg-white text-brand-dark shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    New Customer
                  </button>
                </div>

                <div className="text-center space-y-1">
                  <h3 className="font-bold text-lg text-slate-900">
                    {authMode === "login" ? "Welcome Back to WeFDe" : "Create Your WeFDe Account"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {authMode === "login" 
                      ? "Enter your mobile number to view orders and saved sizes" 
                      : "Enter your details for doorstep pickup and delivery"}
                  </p>
                </div>

                {authError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                    {authError}
                  </div>
                )}

                <form onSubmit={handleAuthSubmit} className="space-y-3">
                  
                  {authMode === "signup" && (
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        Your Full Name *
                      </label>
                      <input 
                        type="text" 
                        required 
                        placeholder="e.g. Radhika Sundaram" 
                        value={authName} 
                        onChange={(e) => setAuthName(e.target.value)} 
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-700" 
                      />
                    </div>
                  )}

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      10-Digit Mobile Number *
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 text-xs font-bold text-slate-400 border-r border-slate-200 pr-2">
                        +91
                      </span>
                      <input 
                        type="tel" 
                        required 
                        maxLength={10}
                        placeholder="9876543210" 
                        value={authPhone} 
                        onChange={(e) => setAuthPhone(e.target.value.replace(/\D/g, ""))} 
                        className="w-full pl-14 pr-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-700 font-mono" 
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      Must be a valid 10-digit Indian phone number
                    </span>
                  </div>

                  {authMode === "signup" && (
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        Pickup & Delivery Address
                      </label>
                      <textarea 
                        rows={2}
                        placeholder="House No, Street, Area & Landmark" 
                        value={authAddress} 
                        onChange={(e) => setAuthAddress(e.target.value)} 
                        className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-700" 
                      />
                    </div>
                  )}

                  <button 
                    type="submit" 
                    /*className="w-full py-3 rounded-xl bg-brand text-white font-bold text-xs hover:bg-teal-900 transition shadow-md flex items-center justify-center gap-1.5"*/
                    className="w-full py-2 rounded-xl theme-btn-primary font-bold text-xs shadow-md transition flex items-center justify-center gap-1.5"
                  >
                    <span>{authMode === "login" ? "View Stitching Catalog" : "Create Account & Browse"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <div className="pt-2 text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
                  <span>Secure & Private Account</span>
                </div>
              </div>

            </div>

            {/* Simple 4-Step How It Works */}
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <div className="text-center max-w-lg mx-auto">
                <h3 className="font-bold text-xl text-slate-900">How WeFDe Works</h3>
                <p className="text-xs text-slate-500 mt-1">Four easy steps from raw cloth to your doorstep trial</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-center">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="w-9 h-9 rounded-full bg-brand text-white flex items-center justify-center font-bold text-xs mx-auto mb-3">1</div>
                  <h4 className="font-bold text-xs text-slate-900">Choose Dress Style</h4>
                  <p className="text-[11px] text-slate-500 mt-1">Pick a blouse, kurti, lehenga, or anarkali.</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="w-9 h-9 rounded-full bg-brand text-white flex items-center justify-center font-bold text-xs mx-auto mb-3">2</div>
                  <h4 className="font-bold text-xs text-slate-900">Doorstep Pickup</h4>
                  <p className="text-[11px] text-slate-500 mt-1">Rider collects your cloth and sample dress.</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="w-9 h-9 rounded-full bg-brand text-white flex items-center justify-center font-bold text-xs mx-auto mb-3">3</div>
                  <h4 className="font-bold text-xs text-slate-900">Tailor Phone Call</h4>
                  <p className="text-[11px] text-slate-500 mt-1">Master tailor calls you to check neck style and price.</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="w-9 h-9 rounded-full bg-brand text-white flex items-center justify-center font-bold text-xs mx-auto mb-3">4</div>
                  <h4 className="font-bold text-xs text-slate-900">Home Trial</h4>
                  <p className="text-[11px] text-slate-500 mt-1">Delivered in 5 days with free alteration pickup.</p>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ================= VIEW 1: DRESS CATALOG ================= */}
        {activeTab === "catalog" && (
          <div className="space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-4">
              <div>
                <h2 className="font-bold text-2xl text-slate-900">Custom Stitching Catalog</h2>
                <p className="text-xs text-slate-500 mt-0.5">Pick a style, select optional extra work, and book your pickup.</p>
              </div>
              <div className="text-xs font-bold text-brand bg-brand-light px-3.5 py-1.5 rounded-full border border-teal-200 self-start">
                Ready in 4 to 12 Days
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {designs.map((item) => (
                <div key={item.id} className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col group">
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 backdrop-blur text-xs font-bold text-slate-800 shadow-sm border border-slate-100">
                      {item.category}
                    </span>
                    <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-teal-900 text-xs font-bold flex items-center gap-1.5 shadow-md border border-slate-200/80">
                      <Clock className="w-3.5 h-3.5 text-teal-700 stroke-[2.5]" />
                      <span>{item.estimated_turnaround_days} Days</span>
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-brand transition">{item.title}</h3>
                      <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">{item.description}</p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Stitching From</span>
                        <span className="text-lg font-black text-slate-900 flex items-center">
                          <IndianRupee className="w-4 h-4" />{item.base_stitching_price}
                        </span>
                      </div>
                      <button 
                        onClick={() => {
                          if (!currentUser) {
                            setActiveTab("auth");
                          } else {
                            setSelectedDesignForOrder(item);
                          }
                        }}
                        className="w-full py-2 rounded-xl theme-btn-primary font-bold text-xs shadow-md transition flex items-center justify-center gap-1.5"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        Book Stitching
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= VIEW 2: MY ORDERS & INVOICES ================= */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <div className="border-b border-slate-200 pb-3 flex justify-between items-center">
              <div>
                <h2 className="font-bold text-2xl text-slate-900">Your Stitching Bookings</h2>
                <p className="text-xs text-slate-500 mt-0.5">Track tailoring steps and view printable receipts.</p>
              </div>
              <button 
                onClick={() => setActiveTab("catalog")}
                className="text-xs font-bold text-brand hover:underline"
              >
                + Book Another Stitching
              </button>
            </div>

            {userOrders.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl text-center border border-slate-200 shadow-sm space-y-3">
                <Package className="w-12 h-12 text-slate-300 mx-auto" />
                <h3 className="font-bold text-slate-800 text-lg">No Active Bookings</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Pick a blouse or dress from our catalog to book your doorstep pickup!
                </p>
                <button onClick={() => setActiveTab("catalog")} className="px-5 py-2.5 bg-brand text-white font-bold text-xs rounded-xl shadow-sm">
                  Browse Stitching Catalog
                </button>
              </div>
            ) : (
              userOrders.map((ord) => {
                const activeIndex = ORDER_STEPS.findIndex(s => s.id === ord.status);
                return (
                  <div key={ord.id} className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                      <div className="flex items-center gap-3">
                        <img 
                          src={ord.design_image || "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=120"} 
                          alt="" 
                          className="w-14 h-14 rounded-2xl object-cover border border-slate-200" 
                        />
                        <div>
                          <h4 className="font-bold text-base text-slate-900">{ord.design_title}</h4>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Size Method: <span className="font-bold text-brand">{ord.fit_label}</span> • Booked: {ord.created_at}
                          </p>
                          <span className="text-xs font-bold text-slate-900 mt-1 block">
                            Estimated Price: ₹{ord.total_amount}
                          </span>
                        </div>
                      </div>

                      <button 
                        onClick={() => handleOpenBill(ord)}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 transition border border-slate-200 self-start sm:self-center"
                      >
                        <FileText className="w-3.5 h-3.5 text-teal-700" />
                        <span>View Receipt</span>
                      </button>
                    </div>

                    {/* 7-Stage Order Progress Bar */}
                    <div className="pt-2">
                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                        {ORDER_STEPS.map((s, idx) => {
                          const isDone = idx <= activeIndex;
                          const isCurrent = idx === activeIndex;
                          return (
                            <div key={s.id} className="flex flex-col items-center text-center p-2 rounded-xl bg-slate-50">
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs mb-1.5 transition ${
                                isCurrent 
                                  ? 'bg-brand text-white ring-4 ring-brand/20 scale-105' 
                                  : isDone ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-400'
                              }`}>
                                {isDone ? "✓" : idx + 1}
                              </div>
                              <span className={`text-[10px] font-bold leading-tight ${isCurrent ? 'text-teal-900' : isDone ? 'text-slate-800' : 'text-slate-400'}`}>
                                {s.label}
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

      {/* ================= MODAL: BOOKING & MEASUREMENT SELECTION ================= */}
      {selectedDesignForOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6 space-y-5 my-8 border border-slate-200">
            
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-teal-700 uppercase tracking-wider block">Book Your Stitching</span>
                <h3 className="font-bold text-lg text-slate-900">{selectedDesignForOrder.title}</h3>
              </div>
              <button onClick={() => setSelectedDesignForOrder(null)} className="p-1 rounded-full hover:bg-slate-100">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handlePlaceOrder} className="space-y-4 text-xs">
              
              {/* 1. Measurement Choice */}
              <div>
                <label className="font-bold text-slate-800 block mb-1.5 text-[11px]">
                  How would you like to give your measurements? *
                </label>
                <div className="space-y-2">
                  
                  <label className={`p-3 rounded-2xl border flex items-start gap-3 cursor-pointer transition ${measurementMode === 'SAMPLE_PICKUP' ? 'bg-brand-light border-teal-700' : 'bg-slate-50 border-slate-200'}`}>
                    <input 
                      type="radio" 
                      name="measurement_mode" 
                      value="SAMPLE_PICKUP"
                      checked={measurementMode === "SAMPLE_PICKUP"}
                      onChange={() => setMeasurementMode("SAMPLE_PICKUP")}
                      className="mt-0.5 text-brand"
                    />
                    <div>
                      <p className="font-bold text-slate-900 text-xs">Send a Sample Dress with Your Cloth (Easiest & Best)</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Our rider picks up your favorite fitting blouse or kurti. Our tailor makes an exact copy of its size.
                      </p>
                    </div>
                  </label>

                  <label className={`p-3 rounded-2xl border flex items-start gap-3 cursor-pointer transition ${measurementMode === 'STYLIST_VISIT' ? 'bg-brand-light border-teal-700' : 'bg-slate-50 border-slate-200'}`}>
                    <input 
                      type="radio" 
                      name="measurement_mode" 
                      value="STYLIST_VISIT"
                      checked={measurementMode === "STYLIST_VISIT"}
                      onChange={() => setMeasurementMode("STYLIST_VISIT")}
                      className="mt-0.5 text-brand"
                    />
                    <div>
                      <p className="font-bold text-slate-900 text-xs">Book Home Visit by Master Tailor</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        A tailor visits your home to take body measurements and check your fabric.
                      </p>
                    </div>
                  </label>

                  <label className={`p-3 rounded-2xl border flex items-start gap-3 cursor-pointer transition ${measurementMode === 'VAULT_PROFILE' ? 'bg-brand-light border-teal-700' : 'bg-slate-50 border-slate-200'}`}>
                    <input 
                      type="radio" 
                      name="measurement_mode" 
                      value="VAULT_PROFILE"
                      checked={measurementMode === "VAULT_PROFILE"}
                      onChange={() => setMeasurementMode("VAULT_PROFILE")}
                      className="mt-0.5 text-brand"
                    />
                    <div>
                      <p className="font-bold text-slate-900 text-xs">Use My Saved Measurements</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Choose from sizes you previously typed and saved in your account.
                      </p>
                    </div>
                  </label>

                </div>
              </div>

              {/* Saved profile dropdown if selected */}
              {measurementMode === "VAULT_PROFILE" && (
                <div className="p-3 bg-brand-light/60 rounded-2xl border border-teal-200 space-y-2">
                  <label className="font-bold text-slate-800 block text-[11px]">Select Saved Size Profile:</label>
                  {userMeasurements.length === 0 ? (
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-slate-500">No saved sizes yet.</span>
                      <button 
                        type="button" 
                        onClick={() => setIsNewProfileModalOpen(true)}
                        className="text-brand font-bold hover:underline"
                      >
                        + Add Size Now
                      </button>
                    </div>
                  ) : (
                    <select 
                      value={selectedMeasurementId} 
                      onChange={(e) => setSelectedMeasurementId(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                    >
                      {userMeasurements.map(m => (
                        <option key={m.id} value={m.id}>
                          {m.profile_name} ({m.garment_type}) - Bust: {m.bust || '-'}", Waist: {m.waist || '-'}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              {/* 2. Optional Extra Work */}
              <div className="space-y-2">
                <label className="font-bold text-slate-800 block text-[11px]">
                  Optional Extra Work (Estimated Cost)
                </label>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-slate-700">Add Cotton Lining Cloth</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 font-semibold">+₹150</span>
                      <input 
                        type="checkbox" 
                        checked={liningRequired} 
                        onChange={(e) => setLiningRequired(e.target.checked)} 
                        className="rounded text-brand focus:ring-teal-700" 
                      />
                    </div>
                  </label>

                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-slate-700">Add Designer Tassels (Latkan) & Back Strings</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 font-semibold">+₹100</span>
                      <input 
                        type="checkbox" 
                        checked={latkanTassels} 
                        onChange={(e) => setLatkanTassels(e.target.checked)} 
                        className="rounded text-brand focus:ring-teal-700" 
                      />
                    </div>
                  </label>

                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-slate-700">Add Cancan Net for Extra Skirt Flare</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 font-semibold">+₹350</span>
                      <input 
                        type="checkbox" 
                        checked={cancanPadding} 
                        onChange={(e) => setCancanPadding(e.target.checked)} 
                        className="rounded text-brand focus:ring-teal-700" 
                      />
                    </div>
                  </label>
                </div>
                <span className="text-[10px] text-slate-400 block italic">
                  * Note: Master tailor will call to confirm final price after checking your fabric and embroidery.
                </span>
              </div>

              {/* 3. Neck & Sleeve instructions */}
              <div className="grid grid-cols-1 gap-2">
                <div>
                  <label className="font-bold text-slate-800 block text-[11px] mb-1">
                    Neck & Sleeve Style Preferences
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. Round neck front, deep square neck back"
                    value={necklinePreference}
                    onChange={(e) => setNecklinePreference(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-800 block text-[11px] mb-1">
                    Any Special Stitching Notes
                  </label>
                  <textarea 
                    rows={2}
                    placeholder="e.g. Leave 2 inches extra cloth inside for future loosening"
                    value={customizationNotes}
                    onChange={(e) => setCustomizationNotes(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              {/* Total Price Estimate */}
              <div className="p-4 bg-brand-light rounded-2xl border border-teal-200 flex justify-between items-center">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Estimated Total</span>
                  <span className="text-xs text-slate-500">Includes stitching, extra work & 5% tax</span>
                </div>
                <span className="text-lg font-black text-teal-900">
                  ₹{calculateEstimatedTotal()}
                </span>
              </div>

              {/* Dual Action Buttons: Confirm OR Go Back */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedDesignForOrder(null)}
                  className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition border border-slate-200 text-center"
                >
                  ← Back to Catalog
                </button>

                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl theme-btn-primary font-bold text-xs shadow-md transition flex items-center justify-center gap-1.5"
                >
                  Schedule Pickup & Book
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: DIGITAL RECEIPT / INVOICE ================= */}
      {activeBill && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 space-y-4 border border-slate-200">
            <div className="flex justify-between items-start border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-bold text-lg text-teal-900">WeFDe Stitching Receipt</h3>
                <p className="text-[11px] font-mono text-slate-400">{activeBill.bill_number}</p>
              </div>
              <button onClick={() => setActiveBill(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <div className="text-xs space-y-2.5">
              <div className="flex justify-between text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <span>Customer: <b>{activeBill.customer.name}</b></span>
                <span>Date: <b>{activeBill.order_date}</b></span>
              </div>

              <div className="border-t border-slate-100 pt-2 space-y-1.5">
                {activeBill.line_items.map((l, i) => (
                  <div key={i} className="flex justify-between text-slate-600">
                    <span>{l.item}</span>
                    <span className="font-medium text-slate-900">₹{l.amount}</span>
                  </div>
                ))}
              </div>

              <div className="border-t-2 border-slate-200 pt-2 flex justify-between font-bold text-sm text-slate-900">
                <span>Total Amount:</span>
                <span className="font-black text-teal-900 text-base">₹{activeBill.total_amount}</span>
              </div>
            </div>

            <div className="pt-2">
              <button 
                onClick={() => window.print()} 
                className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-800 transition"
              >
                <Printer className="w-4 h-4" /> Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SLIDE-OVER: SAVED MEASUREMENTS ================= */}
      {isVaultOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl p-6 flex flex-col justify-between border-l border-slate-200">
            <div>
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <Ruler className="w-5 h-5 text-teal-700" /> Saved Size Profiles
                </h3>
                <button onClick={() => setIsVaultOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
              </div>

              <div className="space-y-4 mt-5">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                  <p className="text-xs font-bold text-slate-900">{currentUser?.full_name}</p>
                  <p className="text-[11px] text-slate-500">{currentUser?.phone_number}</p>
                </div>

                <button 
                  onClick={() => setIsNewProfileModalOpen(true)} 
                  className="w-full py-2.5 bg-brand-light text-brand font-bold text-xs rounded-xl border border-teal-200 hover:bg-teal-100 transition"
                >
                  + Add New Size Profile
                </button>

                <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
                  {userMeasurements.length === 0 ? (
                    <div className="text-center py-8 text-slate-400 text-xs">
                      No saved sizes yet. Most customers prefer sending a sample blouse!
                    </div>
                  ) : (
                    userMeasurements.map(m => (
                      <div key={m.id} className="p-3.5 rounded-2xl border border-slate-200 text-xs space-y-1 bg-slate-50">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-900">{m.profile_name}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand text-white">
                            {m.garment_type}
                          </span>
                        </div>
                        <p className="text-slate-500 text-[11px]">
                          Bust: {m.bust || '-'}" • Waist: {m.waist || '-'}" • Length: {m.length || '-'}"
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <button 
              onClick={handleLogout}
              className="w-full py-2.5 text-xs text-red-600 font-bold hover:underline border-t border-slate-100"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD MANUAL SIZE PROFILE ================= */}
      {isNewProfileModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-xl p-5 space-y-4 border border-slate-200">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-sm text-slate-900">Record Measurement Profile</h3>
              <button onClick={() => setIsNewProfileModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            
            <form onSubmit={handleSaveMeasurement} className="space-y-3 text-xs">
              <input 
                type="text" 
                required 
                placeholder="Profile Name (e.g. My Saree Blouse Size)" 
                value={newMeasurement.profile_name} 
                onChange={(e) => setNewMeasurement({...newMeasurement, profile_name: e.target.value})} 
                className="w-full px-3 py-2 text-xs border rounded-xl" 
              />
              <select 
                value={newMeasurement.garment_type} 
                onChange={(e) => setNewMeasurement({...newMeasurement, garment_type: e.target.value})} 
                className="w-full px-3 py-2 text-xs border rounded-xl bg-white"
              >
                <option value="Blouse">Blouse</option>
                <option value="Kurti">Kurti</option>
                <option value="Lehenga">Lehenga</option>
                <option value="Anarkali">Anarkali</option>
              </select>

              <div className="grid grid-cols-2 gap-2">
                <input type="number" step="0.5" placeholder="Bust (inches)" value={newMeasurement.bust} onChange={(e) => setNewMeasurement({...newMeasurement, bust: e.target.value})} className="p-2 text-xs border rounded-lg" />
                <input type="number" step="0.5" placeholder="Waist (inches)" value={newMeasurement.waist} onChange={(e) => setNewMeasurement({...newMeasurement, waist: e.target.value})} className="p-2 text-xs border rounded-lg" />
                <input type="number" step="0.5" placeholder="Length (inches)" value={newMeasurement.length} onChange={(e) => setNewMeasurement({...newMeasurement, length: e.target.value})} className="p-2 text-xs border rounded-lg" />
                <input type="number" step="0.5" placeholder="Shoulder (inches)" value={newMeasurement.shoulder} onChange={(e) => setNewMeasurement({...newMeasurement, shoulder: e.target.value})} className="p-2 text-xs border rounded-lg" />
              </div>

              <button type="submit" className="w-full py-2.5 bg-brand text-white font-bold text-xs rounded-xl shadow-sm">
                Save Measurements
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        <p>© 2025 WeFDe Doorstep Tailoring. Easy, comfortable custom stitching for women & children.</p>
      </footer>

    </div>
  );
}
