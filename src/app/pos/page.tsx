"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Clock,
  LayoutGrid,
  Printer,
  ShoppingBag,
  PauseCircle,
  Pause,
  MessageSquare,
  Percent,
  XCircle,
  Search as SearchIcon,
  Trash2,
  Package,
  CreditCard,
  Plus,
  X,
  Check,
  Loader2,
  ArrowLeft,
  Calculator,
  Upload,
} from "lucide-react";
import "./pos.css";
import { Dialog } from "@/components/ui/Dialog";
import { Snackbar } from "@/components/ui/Snackbar";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { Avatar } from "@/components/ui/Avatar";
import * as offlineStore from "../../lib/posOfflineStore";

// ==================
// Preferences / Modifiers
// ==================
const modifierOptions = [
  "No special requirements",
  "Size: XS",
  "Size: S",
  "Size: M",
  "Size: L",
  "Size: XL",
  "Colour: Black",
  "Colour: White",
  "Colour: Navy",
  "Gift wrap",
  "Express dispatch",
  "Include receipt",
];

// ==================
// Types
// ==================
interface OrderItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  mods: string[];
  note: string;
}

interface HeldOrder {
  _id: string;
  orderNumber: number;
  tableNum: number;
  guestCount: number;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  serviceCharge: number;
  tip: number;
  total: number;
  paymentMethod: string;
  createdAt: string;
}

interface TableMapInfo {
  num: number;
  seats: number;
  status: "occupied" | "available" | "reserved" | "dirty";
}

const initialTables: TableMapInfo[] = [
  { num: 1, seats: 4, status: "occupied" },
  { num: 2, seats: 2, status: "occupied" },
  { num: 3, seats: 4, status: "available" },
  { num: 4, seats: 2, status: "occupied" },
  { num: 5, seats: 6, status: "reserved" },
  { num: 6, seats: 4, status: "available" },
  { num: 7, seats: 8, status: "occupied" },
  { num: 8, seats: 8, status: "available" },
  { num: 9, seats: 8, status: "dirty" },
  { num: 10, seats: 6, status: "available" },
  { num: 11, seats: 2, status: "available" },
  { num: 12, seats: 4, status: "occupied" },
];

export default function POSPage() {
  const router = useRouter();
  const [mobileView, setMobileView] = useState<"menu" | "cart">("menu");

  // ==================
  // State
  // ==================
  const [clockTime, setClockTime] = useState("");
  const [currentUser, setCurrentUser] = useState("Cashier");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  // Live Menu and Categories States
  const [categories, setCategories] = useState<{ _id: string; name: string }[]>([]);
  const [products, setProducts] = useState<{
    _id: string;
    name: string;
    price: number;
    img: string;
    desc: string;
    categoryId: string;
  }[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [businessName, setBusinessName] = useState("My Store");

  // Orders State
  const [currentOrder, setCurrentOrder] = useState<OrderItem[]>([]);
  const [heldOrders, setHeldOrders] = useState<HeldOrder[]>([]);
  const [recalledOrderId, setRecalledOrderId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [orderNumber, setOrderNumber] = useState(1001);
  const [currentTableNum, setCurrentTableNum] = useState(4);
  const [guestCount, setGuestCount] = useState(2);

  // Modals & UI states
  const [tableMapOpen, setTableMapOpen] = useState(false);
  const [modifierModalOpen, setModifierModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [heldModalOpen, setHeldModalOpen] = useState(false);
  const [calculatorOpen, setCalculatorOpen] = useState(false);

  // Calculator States
  const [calcDisplay, setCalcDisplay] = useState("0");
  const [prevVal, setPrevVal] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [clearNext, setClearNext] = useState(false);

  // Toast / Snackbar
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState("");

  // Modifiers specific states
  const [pendingItem, setPendingItem] = useState<{
    id: string;
    name: string;
    price: number;
    img: string;
    desc: string;
  } | null>(null);
  const [selectedMods, setSelectedMods] = useState<string[]>(["No modifications"]);
  const [pendingNote, setPendingNote] = useState("");

  // Payment specific states
  const [payMode, setPayMode] = useState<"full" | "split">("full");
  const [payMethod, setPayMethod] = useState("Card");
  const [tipPercent, setTipPercent] = useState<number>(10); // in percent
  const [customTipVal, setCustomTipVal] = useState("");
  const [cashReceived, setCashReceived] = useState<number>(0);

  // Quick Add Product States
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickName, setQuickName] = useState("");
  const [quickPrice, setQuickPrice] = useState("");
  const [quickCategoryId, setQuickCategoryId] = useState("");
  const [quickImage, setQuickImage] = useState("https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=60");
  const [quickImageTab, setQuickImageTab] = useState<"preset" | "upload" | "url">("preset");
  const [quickSaving, setQuickSaving] = useState(false);

  const quickImagePresets = [
    { name: "Fresh Food", url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=60" },
    { name: "Beverage", url: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&auto=format&fit=crop&q=60" },
    { name: "Grocery", url: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&auto=format&fit=crop&q=60" },
    { name: "General Item", url: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400&auto=format&fit=crop&q=60" },
  ];

  // Offline/Online States
  const [isOnline, setIsOnline] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [cacheAgeStr, setCacheAgeStr] = useState<string | null>(null);

  // Helper: Get JWT Headers
  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  // Live Clock effect
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setClockTime(
        now.toLocaleTimeString("en-NG", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  // Sync pending actions helper
  const syncPendingActions = async () => {
    if (syncing) return;
    const actions = offlineStore.getPendingActions();
    if (actions.length === 0) return;

    setSyncing(true);
    triggerToast(`Syncing ${actions.length} pending offline actions...`);

    const headers = getHeaders();
    let successCount = 0;

    for (const action of actions) {
      try {
        let res;
        if (action.method === "POST") {
          res = await fetch(apiUrl(action.url), {
            method: "POST",
            headers,
            body: JSON.stringify(action.body),
          });
        } else if (action.method === "DELETE") {
          res = await fetch(apiUrl(action.url), {
            method: "DELETE",
            headers,
          });
        }

        if (res && res.ok) {
          offlineStore.removePendingAction(action.localId);
          successCount++;
        } else {
          console.warn("[POS Sync] Failed to sync action, pausing", action, res);
          break;
        }
      } catch (err) {
        console.error("[POS Sync] Error syncing action, pausing", action, err);
        break;
      }
    }

    const remaining = offlineStore.getPendingCount();
    setPendingCount(remaining);
    setSyncing(false);

    if (remaining === 0) {
      triggerToast(`Successfully synced ${successCount} offline action(s)`);
      fetchHeldOrders();
      fetchNextOrderNumber();
    } else {
      triggerToast(`Sync paused. ${remaining} action(s) still pending.`);
    }
  };

  const syncPendingActionsRef = React.useRef(syncPendingActions);
  useEffect(() => {
    syncPendingActionsRef.current = syncPendingActions;
  }, [syncPendingActions]);

  // Network Event Listeners
  useEffect(() => {
    if (typeof window !== "undefined") {
      const online = navigator.onLine;
      setIsOnline(online);
      setPendingCount(offlineStore.getPendingCount());

      const handleOnline = () => {
        setIsOnline(true);
        syncPendingActionsRef.current();
      };
      const handleOffline = () => {
        setIsOnline(false);
      };

      window.addEventListener("online", handleOnline);
      window.addEventListener("offline", handleOffline);

      const ageInterval = setInterval(() => {
        setCacheAgeStr(offlineStore.getCacheAge());
      }, 60000);
      setCacheAgeStr(offlineStore.getCacheAge());

      return () => {
        window.removeEventListener("online", handleOnline);
        window.removeEventListener("offline", handleOffline);
        clearInterval(ageInterval);
      };
    }
  }, []);

  // Fetch POS Data on Mount / Auth check
  useEffect(() => {
    const token = localStorage.getItem("jwt_token");
    if (!token) {
      router.push("/login");
      return;
    }
    const role = localStorage.getItem("user_role") || "Owner";
    if (role !== "Owner") {
      fetch(apiUrl("/staff/permissions"), {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
        .then((r) => r.ok ? r.json() : null)
        .then((data) => {
          const DEFAULT_ROLE_PERMISSIONS: Record<string, string[]> = {
            Owner: ["POS", "Orders", "Menu", "Delivery", "Customers", "Marketing", "Inventory", "Staff", "Reports", "Payments", "Settings"],
            Manager: ["POS", "Orders", "Menu", "Delivery", "Customers", "Marketing", "Inventory", "Staff"],
            Chef: ["Orders", "Menu", "Inventory"],
            Driver: ["Delivery"],
            Cashier: ["POS", "Orders"],
          };
          const perms = data ? (data[role] || DEFAULT_ROLE_PERMISSIONS[role] || []) : (DEFAULT_ROLE_PERMISSIONS[role] || []);
          if (!perms.includes("POS")) {
            router.push("/dashboard");
          }
        })
        .catch(() => { });
    }
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const u = JSON.parse(userStr);
        setCurrentUser(u.name || "Cashier");
      } catch (e) {
        // Fallback
      }
    }
    // Also check plain-string stored name from login/onboarding
    const plainUser = localStorage.getItem("current_user");
    if (plainUser) {
      setCurrentUser(plainUser);
    }
    fetchPOSData();
  }, [router]);

  const fetchPOSData = async () => {
    setLoading(true);
    const online = typeof window !== "undefined" ? navigator.onLine : true;
    setIsOnline(online);

    if (!online) {
      const cached = offlineStore.getCachedPOSData();
      if (cached) {
        setCategories(cached.categories);
        setProducts(cached.products);
        if (cached.categories.length > 0) {
          setActiveCategoryId(cached.categories[0]._id);
        }
        if (cached.settings.businessName) {
          setBusinessName(cached.settings.businessName);
        }
        const cachedHeld = offlineStore.getCachedHeldOrders();
        setHeldOrders(cachedHeld);
        setCacheAgeStr(offlineStore.getCacheAge());
        setLoading(false);
        triggerToast("Loaded from local offline cache");
      } else {
        triggerToast("No cached data available offline");
        setLoading(false);
      }
      return;
    }

    try {
      const headers = getHeaders();

      // Fetch categories
      const catRes = await fetch(apiUrl("/products/categories"), { headers });
      if (!catRes.ok) throw new Error("Failed to fetch categories");
      const catData = await catRes.json();
      setCategories(catData);
      if (catData.length > 0) {
        setActiveCategoryId(catData[0]._id);
      }

      // Fetch products
      const prodRes = await fetch(apiUrl("/products/products"), { headers });
      if (!prodRes.ok) throw new Error("Failed to fetch products");
      const prodData = await prodRes.json();
      const availableProds = prodData.filter((p: any) => p.available !== false);
      setProducts(availableProds);

      // Fetch settings for business name
      let bizName = "My Store";
      try {
        const setRes = await fetch(apiUrl("/settings"), { headers });
        if (setRes.ok) {
          const setData = await setRes.json();
          if (setData.businessName) {
            setBusinessName(setData.businessName);
            bizName = setData.businessName;
          }
        }
      } catch (e) {
        console.error("Failed to fetch settings name", e);
      }

      // Save to offline cache
      offlineStore.cachePOSData(catData, availableProds, { businessName: bizName });
      setCacheAgeStr("just now");

      // Fetch held orders & order sequence
      await fetchHeldOrders();
      await fetchNextOrderNumber();

      // Sync any pending actions
      syncPendingActions();

    } catch (err: any) {
      triggerToast(err.message || "Error loading POS data");
    } finally {
      setLoading(false);
    }
  };

  const fetchHeldOrders = async () => {
    const online = typeof window !== "undefined" ? navigator.onLine : true;
    if (!online) {
      const cachedHeld = offlineStore.getCachedHeldOrders();
      setHeldOrders(cachedHeld);
      return;
    }
    try {
      const headers = getHeaders();
      const heldRes = await fetch(apiUrl("/orders/held"), { headers });
      if (!heldRes.ok) throw new Error("Failed to fetch held orders");
      const heldData = await heldRes.json();
      setHeldOrders(heldData);
      offlineStore.cacheHeldOrders(heldData);
    } catch (err: any) {
      console.error(err);
    }
  };

  const fetchNextOrderNumber = async () => {
    const online = typeof window !== "undefined" ? navigator.onLine : true;
    if (!online) {
      return;
    }
    try {
      const headers = getHeaders();
      const seqRes = await fetch(apiUrl("/orders/next-number"), { headers });
      if (!seqRes.ok) throw new Error("Failed to fetch next order number");
      const seqData = await seqRes.json();
      setOrderNumber(seqData.nextOrderNumber);
    } catch (err: any) {
      console.error(err);
    }
  };

  // Image Safe URL
  const getImgUrl = (img: string) => {
    if (!img) return "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=60";
    if (img.startsWith("http") || img.startsWith("data:")) return img;
    return `https://images.unsplash.com/${img}?w=400&auto=format&fit=crop&q=60`;
  };

  const handleLogout = () => {
    localStorage.removeItem("jwt_token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  // Toast helper
  const triggerToast = (msg: string) => {
    setSnackbarMsg(msg);
    setSnackbarOpen(true);
  };

  // Calculations
  const calculateSubtotal = () => {
    return currentOrder.reduce((sum, item) => sum + item.price * item.qty, 0);
  };

  const [hasDiscount, setHasDiscount] = useState(false);

  const getSubtotal = calculateSubtotal();
  const discountAmount = hasDiscount ? getSubtotal * 0.1 : 0;
  const afterDiscount = getSubtotal - discountAmount;
  const serviceCharge = afterDiscount * 0.125;

  const getTipAmount = () => {
    if (tipPercent === -1) {
      return parseFloat(customTipVal) || 0;
    }
    return afterDiscount * (tipPercent / 100);
  };

  const tipAmount = getTipAmount();
  const totalAmount = afterDiscount + serviceCharge + tipAmount;

  const changeDue = Math.max(0, cashReceived - totalAmount);

  // Menu Search / Filtering
  const getFilteredItems = () => {
    if (!searchQuery.trim()) {
      return products.filter((p) => p.categoryId === activeCategoryId);
    }
    const q = searchQuery.toLowerCase();
    return products.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        (item.desc && item.desc.toLowerCase().includes(q))
    );
  };

  // Add Item Direct Click
  const handleItemClick = (item: any) => {
    setCurrentOrder((prev) => {
      const existingIdx = prev.findIndex(
        (o) => o.id === item._id && (!o.mods || o.mods.length === 0) && !o.note
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].qty += 1;
        return updated;
      } else {
        return [
          ...prev,
          {
            id: item._id,
            name: item.name,
            price: item.price,
            qty: 1,
            mods: [],
            note: "",
          },
        ];
      }
    });

    triggerToast(`${item.name} added`);
  };

  // Quick Add Submit Handler
  const handleQuickImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      triggerToast("Image file size should be less than 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (reader.result) {
        setQuickImage(reader.result.toString());
      }
    };
    reader.readAsDataURL(file);
  };

  const handleQuickAddSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!quickName.trim()) {
      triggerToast("Please enter a product name");
      return;
    }
    const numPrice = parseFloat(quickPrice);
    if (isNaN(numPrice) || numPrice < 0) {
      triggerToast("Please enter a valid price");
      return;
    }

    const targetCategoryId = quickCategoryId || activeCategoryId || (categories[0]?._id ?? "");
    if (!targetCategoryId) {
      triggerToast("No category available. Please select or create a category.");
      return;
    }

    setQuickSaving(true);
    const finalImg = quickImage.trim() || quickImagePresets[0].url;

    const productPayload = {
      name: quickName.trim(),
      price: numPrice,
      img: finalImg,
      categoryId: targetCategoryId,
      available: true,
      desc: "Quick added from POS",
    };

    const online = typeof window !== "undefined" ? navigator.onLine : true;

    if (online) {
      try {
        const headers = getHeaders();
        const res = await fetch(apiUrl("/products/products"), {
          method: "POST",
          headers,
          body: JSON.stringify(productPayload),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || "Failed to create product");
        }

        const newProd = await res.json();
        // Update menu list state
        setProducts((prev) => [newProd, ...prev]);

        // Add directly to cart
        handleItemClick(newProd);

        triggerToast(`Created "${newProd.name}" & added to order!`);
        setQuickName("");
        setQuickPrice("");
        setQuickImage(quickImagePresets[0].url);
        setQuickAddOpen(false);
      } catch (err: any) {
        triggerToast(err.message || "Error creating product");
      } finally {
        setQuickSaving(false);
      }
    } else {
      // Offline fallback
      const tempId = `quick_off_${Date.now()}`;
      const newProd = {
        _id: tempId,
        name: productPayload.name,
        price: productPayload.price,
        img: productPayload.img,
        desc: productPayload.desc,
        categoryId: productPayload.categoryId,
      };

      setProducts((prev) => [newProd, ...prev]);
      handleItemClick(newProd);

      offlineStore.queueOfflineAction({
        url: "/products/products",
        method: "POST",
        body: productPayload,
      });

      triggerToast(`Created "${newProd.name}" offline & added to order!`);
      setQuickName("");
      setQuickPrice("");
      setQuickImage(quickImagePresets[0].url);
      setQuickAddOpen(false);
      setQuickSaving(false);
    }
  };

  // Calculator logic
  const handleCalcBtn = (btn: string) => {
    if (btn === "C") {
      setCalcDisplay("0");
      setPrevVal(null);
      setOperation(null);
      setClearNext(false);
      return;
    }

    if (btn === "⌫") {
      setCalcDisplay((prev) => {
        if (prev.length <= 1) return "0";
        return prev.slice(0, -1);
      });
      return;
    }

    if (btn === "%") {
      setCalcDisplay((prev) => String(parseFloat(prev) / 100));
      return;
    }

    if (["+", "-", "×", "÷"].includes(btn)) {
      setPrevVal(parseFloat(calcDisplay));
      setOperation(btn);
      setClearNext(true);
      return;
    }

    if (btn === "=") {
      if (prevVal !== null && operation) {
        const current = parseFloat(calcDisplay);
        let result = 0;
        if (operation === "+") result = prevVal + current;
        if (operation === "-") result = prevVal - current;
        if (operation === "×") result = prevVal * current;
        if (operation === "÷") result = current !== 0 ? prevVal / current : 0;

        setCalcDisplay(String(Number(result.toFixed(4))));
        setPrevVal(null);
        setOperation(null);
        setClearNext(true);
      }
      return;
    }

    if (btn === ".") {
      if (clearNext) {
        setCalcDisplay("0.");
        setClearNext(false);
        return;
      }
      if (!calcDisplay.includes(".")) {
        setCalcDisplay((prev) => prev + ".");
      }
      return;
    }

    // Number keys
    if (clearNext || calcDisplay === "0") {
      setCalcDisplay(btn);
      setClearNext(false);
    } else {
      setCalcDisplay((prev) => prev + btn);
    }
  };
  const toggleModChip = (mod: string) => {
    if (mod === "No modifications") {
      setSelectedMods(["No modifications"]);
    } else {
      setSelectedMods((prev) => {
        const filtered = prev.filter((m) => m !== "No modifications");
        if (filtered.includes(mod)) {
          const next = filtered.filter((m) => m !== mod);
          return next.length === 0 ? ["No modifications"] : next;
        } else {
          return [...filtered, mod];
        }
      });
    }
  };

  const handleConfirmModifier = () => {
    if (!pendingItem) return;
    const finalMods = selectedMods.filter((m) => m !== "No modifications");

    setCurrentOrder((prev) => {
      const existingIdx = prev.findIndex(
        (o) =>
          o.id === pendingItem.id &&
          JSON.stringify(o.mods) === JSON.stringify(finalMods) &&
          o.note === pendingNote.trim()
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].qty += 1;
        return updated;
      } else {
        return [
          ...prev,
          {
            id: pendingItem.id,
            name: pendingItem.name,
            price: pendingItem.price,
            qty: 1,
            mods: finalMods,
            note: pendingNote.trim(),
          },
        ];
      }
    });

    triggerToast(`${pendingItem.name} added`);
    setModifierModalOpen(false);
    setPendingItem(null);
  };

  // Basket quantity updates
  const updateQty = (index: number, delta: number) => {
    setCurrentOrder((prev) => {
      const updated = [...prev];
      updated[index].qty += delta;
      if (updated[index].qty <= 0) {
        updated.splice(index, 1);
      }
      return updated;
    });
  };

  const removeItem = (index: number) => {
    const item = currentOrder[index];
    setCurrentOrder((prev) => prev.filter((_, idx) => idx !== index));
    triggerToast(`${item.name} removed`);
  };

  const handleClearOrder = () => {
    if (!currentOrder.length) return;
    setCurrentOrder([]);
    setHasDiscount(false);
    setRecalledOrderId(null);
    setMobileView("menu");
    triggerToast("Order cleared");
  };

  const handleVoidLastItem = () => {
    if (!currentOrder.length) return;
    const lastItem = currentOrder[currentOrder.length - 1];
    setCurrentOrder((prev) => prev.slice(0, -1));
    triggerToast(`${lastItem.name} voided`);
  };

  const handleDiscountToggle = () => {
    if (!currentOrder.length) {
      triggerToast("Add items first");
      return;
    }
    setHasDiscount((prev) => {
      const next = !prev;
      triggerToast(next ? "10% staff discount applied" : "Discount removed");
      return next;
    });
  };

  // Hold Ticket Action
  const handleHoldOrder = async () => {
    if (!currentOrder.length) {
      triggerToast("Nothing to hold");
      return;
    }

    const online = typeof window !== "undefined" ? navigator.onLine : true;

    // Construct order details
    const payload: any = {
      recalledOrderId,
      orderNumber,
      tableNum: currentTableNum,
      guestCount,
      items: currentOrder,
      subtotal: getSubtotal,
      discount: discountAmount,
      serviceCharge,
      tip: tipAmount,
      total: totalAmount,
      status: "Held",
      cashierName: currentUser,
    };

    if (!online) {
      let finalOrderId = recalledOrderId;
      let finalOrderNumber = orderNumber;

      if (!finalOrderId) {
        // Queue it and generate offline ID
        finalOrderId = offlineStore.queueOfflineAction({
          url: "/orders",
          method: "POST",
          body: { ...payload }
        });

        // Use offline order number sequence
        finalOrderNumber = offlineStore.getOfflineOrderNumber();
        // Update the payload body in queue to have the generated local ID and offline order number
        const actions = offlineStore.getPendingActions();
        const actionIdx = actions.findIndex(a => a.localId === finalOrderId);
        if (actionIdx > -1) {
          actions[actionIdx].body.recalledOrderId = finalOrderId;
          actions[actionIdx].body.orderNumber = finalOrderNumber;
          localStorage.setItem("pos_pending_orders", JSON.stringify(actions));
        }
      } else {
        // It's an edit of an existing held order (could be online or offline id)
        offlineStore.queueOfflineAction({
          url: "/orders",
          method: "POST",
          body: { ...payload }
        });
      }

      // Construct the local HeldOrder object to append to local state
      const localHeldOrder: HeldOrder = {
        _id: finalOrderId!,
        orderNumber: finalOrderNumber,
        tableNum: currentTableNum,
        guestCount,
        items: [...currentOrder],
        subtotal: getSubtotal,
        discount: discountAmount,
        serviceCharge,
        tip: tipAmount,
        total: totalAmount,
        paymentMethod: "Card",
        createdAt: new Date().toISOString()
      };

      // Add to/update local heldOrders list
      setHeldOrders(prev => {
        const idx = prev.findIndex(h => h._id === finalOrderId);
        let next;
        if (idx > -1) {
          next = [...prev];
          next[idx] = localHeldOrder;
        } else {
          next = [localHeldOrder, ...prev];
        }
        offlineStore.cacheHeldOrders(next);
        return next;
      });

      setPendingCount(offlineStore.getPendingCount());

      setCurrentOrder([]);
      setHasDiscount(false);
      setRecalledOrderId(null);
      setMobileView("menu");
      triggerToast(`Order held offline (Order #${finalOrderNumber})`);
      return;
    }

    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl("/orders"), {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to hold order");

      setCurrentOrder([]);
      setHasDiscount(false);
      setRecalledOrderId(null);
      setMobileView("menu");
      triggerToast("Order held");

      await fetchHeldOrders();
      await fetchNextOrderNumber();

    } catch (err: any) {
      triggerToast(err.message || "Error holding order");
    }
  };

  // Recall Held Ticket
  const handleRecallHeld = (idx: number) => {
    const held = heldOrders[idx];
    setCurrentOrder(held.items || []);
    setCurrentTableNum(held.tableNum);
    setGuestCount(held.guestCount);
    setOrderNumber(held.orderNumber);
    setHasDiscount(held.discount > 0);
    setRecalledOrderId(held._id);
    setHeldModalOpen(false);
    triggerToast(`Order #${held.orderNumber} recalled`);
  };

  // Delete Held Ticket
  const handleDeleteHeld = async (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const held = heldOrders[idx];
    const online = typeof window !== "undefined" ? navigator.onLine : true;

    if (!online) {
      offlineStore.queueOfflineAction({
        url: `/orders/${held._id}`,
        method: "DELETE",
      });

      setHeldOrders((prev) => {
        const next = prev.filter((_, i) => i !== idx);
        offlineStore.cacheHeldOrders(next);
        return next;
      });

      if (recalledOrderId === held._id) {
        setRecalledOrderId(null);
        setCurrentOrder([]);
      }

      setPendingCount(offlineStore.getPendingCount());
      triggerToast("Held order deleted offline");
      return;
    }

    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl(`/orders/${held._id}`), {
        method: "DELETE",
        headers,
      });
      if (!res.ok) throw new Error("Failed to delete held order");

      setHeldOrders((prev) => {
        const next = prev.filter((_, i) => i !== idx);
        offlineStore.cacheHeldOrders(next);
        return next;
      });

      if (recalledOrderId === held._id) {
        setRecalledOrderId(null);
        setCurrentOrder([]);
      }
      triggerToast("Held order deleted");
    } catch (err: any) {
      triggerToast(err.message || "Error deleting held order");
    }
  };

  // Payment confirmation
  const handleOpenPayment = (mode: "full" | "split") => {
    setPayMode(mode);
    setCashReceived(0);
    setPayMethod("Card");
    setTipPercent(10);
    setCustomTipVal("");
    setPaymentModalOpen(true);
  };

  const handleConfirmPayment = async () => {
    const online = typeof window !== "undefined" ? navigator.onLine : true;
    const payload = {
      recalledOrderId,
      orderNumber,
      tableNum: currentTableNum,
      guestCount,
      items: currentOrder,
      subtotal: getSubtotal,
      discount: discountAmount,
      serviceCharge,
      tip: tipAmount,
      total: totalAmount,
      paymentMethod: payMethod,
      status: "Paid",
      cashierName: currentUser,
    };

    if (!online) {
      offlineStore.queueOfflineAction({
        url: "/orders",
        method: "POST",
        body: payload,
      });

      if (recalledOrderId) {
        setHeldOrders((prev) => {
          const next = prev.filter((h) => h._id !== recalledOrderId);
          offlineStore.cacheHeldOrders(next);
          return next;
        });
      }

      setPendingCount(offlineStore.getPendingCount());

      setPaymentModalOpen(false);
      setCurrentOrder([]);
      setHasDiscount(false);
      setRecalledOrderId(null);
      setMobileView("menu");
      triggerToast(`Payment saved offline — Order #${orderNumber} will sync when online`);
      return;
    }

    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl("/orders"), {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to process payment");

      setPaymentModalOpen(false);
      setCurrentOrder([]);
      setHasDiscount(false);
      setRecalledOrderId(null);
      setMobileView("menu");
      triggerToast(`Payment completed — Order #${orderNumber} closed`);

      await fetchHeldOrders();
      await fetchNextOrderNumber();

    } catch (err: any) {
      triggerToast(err.message || "Error processing payment");
    }
  };

  // Table selector
  const handleSelectTable = (num: number) => {
    setCurrentTableNum(num);
    const tableInfo = initialTables.find((t) => t.num === num);
    if (tableInfo) {
      setGuestCount(tableInfo.seats);
    }
    setTableMapOpen(false);
    triggerToast(`Switched to Table ${num}`);
  };

  return (
    <div className="bg-ivory text-forest font-sans flex flex-col h-screen overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 bg-cream border-b border-sand/15 flex items-center justify-between px-4 md:px-6 flex-shrink-0 z-30">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="font-serif text-lg font-bold text-forest tracking-wide">
              {businessName}
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-2 bg-ivory rounded-lg px-3 py-1.5 border border-sand/12">
            <MapPin className="w-3.5 h-3.5 text-olive" />
            <span className="text-xs text-bark/70">Store Front</span>
          </div>

          {/* Network/Sync Indicators */}
          <div className="flex items-center gap-2">
            {isOnline ? (
              <div className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-600 rounded-lg px-2.5 py-1.5 border border-emerald-500/20 text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Online</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 bg-rose-500/10 text-rose-600 rounded-lg px-2.5 py-1.5 border border-rose-500/20 text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                <span>Offline {cacheAgeStr ? `(Cached ${cacheAgeStr})` : ""}</span>
              </div>
            )}
            {pendingCount > 0 && (
              <div
                onClick={() => isOnline && syncPendingActions()}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer border transition-colors ${syncing
                  ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                  : "bg-amber-500 text-white border-amber-600 hover:bg-amber-700"
                  }`}
                title={isOnline ? "Click to sync pending actions now" : "Pending offline sync"}
              >
                {syncing ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                <span>{pendingCount} Pending Sync</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-1.5 text-xs text-bark/50">
            <Clock className="w-3.5 h-3.5" />
            <span>{clockTime || "12:00"}</span>
          </div>

          <Button
            variant="ghost"
            size="xs"
            onClick={() => setTableMapOpen(true)}
            className="flex items-center gap-1.5 text-bark/60 hover:text-forest"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Counters</span>
          </Button>

          <Button
            variant="ghost"
            size="xs"
            onClick={() => setCalculatorOpen(true)}
            className="flex items-center gap-1.5 text-bark/60 hover:text-forest"
            title="Calculator"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Calculator</span>
          </Button>

          <Button
            variant="ghost"
            size="xs"
            onClick={() => triggerToast(`Order #${orderNumber} receipt printed`)}
            className="flex items-center gap-1.5 text-bark/60 hover:text-forest"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Print</span>
          </Button>

          <div className="w-px h-5 bg-sand/20" />

          <div className="relative">
            <button
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="flex items-center gap-2 hover:bg-sand/5 px-2 py-1.5 rounded-lg transition-colors cursor-pointer select-none"
            >
              <Avatar initials={currentUser.charAt(0).toUpperCase()} size="sm" status="online" />
              <span className="text-xs text-bark/70 hidden sm:inline">{currentUser}</span>
            </button>

            {profileMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-45"
                  onClick={() => setProfileMenuOpen(false)}
                />
                <div className="absolute right-0 mt-1.5 w-44 bg-cream border border-sand/15 rounded-xl shadow-lg py-1.5 z-50 animate-fade-in text-left">
                  <div className="px-3 py-1.5 border-b border-sand/10 text-[10px] uppercase tracking-wider text-bark/40 font-medium">
                    Signed in as <span className="block text-xs font-semibold text-forest mt-0.5 normal-case tracking-normal">{currentUser}</span>
                  </div>
                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      router.push("/dashboard/products");
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-bark/70 hover:bg-forest/5 hover:text-forest transition-colors cursor-pointer"
                  >
                    Products Dashboard
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 text-xs text-terracotta hover:bg-terracotta/5 transition-colors cursor-pointer border-t border-sand/5"
                  >
                    Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden pos-container">

        {loading && (
          <div className="flex-1 flex flex-col items-center justify-center text-bark/50">
            <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
            <p className="text-sm font-semibold">Syncing Point of Sale...</p>
          </div>
        )}

        {/* Left: Menu Panel */}
        {!loading && (
          <div className={`flex-1 flex flex-col min-w-0 ${mobileView === "menu" ? "flex" : "hidden md:flex"}`}>
            {/* Table Selector Bar */}
            <div className="flex items-center gap-3 px-4 md:px-6 py-3 bg-cream/50 border-b border-sand/10 flex-shrink-0">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-3.5 h-3.5 text-olive" />
                <span className="text-xs font-semibold text-forest">
                  Counter {currentTableNum}
                </span>
                <span className="text-[10px] bg-olive/10 text-olive px-1.5 py-0.5 rounded-full font-medium">
                  {guestCount} customer(s)
                </span>
              </div>
              <div className="flex-1" />
              {heldOrders.length > 0 && (
                <div
                  className="flex items-center gap-1.5 text-xs text-terracotta cursor-pointer hover:text-terracotta-dark font-medium held-badge"
                  onClick={() => setHeldModalOpen(true)}
                >
                  <PauseCircle className="w-3.5 h-3.5" />
                  <span>{heldOrders.length} held</span>
                </div>
              )}
              <span className="text-[10px] text-bark/30 font-mono">
                Order #{orderNumber}
              </span>
            </div>

            {/* Product Search Bar */}
            <div className="px-4 md:px-6 pt-3 pb-1 flex-shrink-0 flex items-center gap-2">
              <div className="relative flex-1 flex items-center">
                <SearchIcon className="w-4 h-4 absolute left-3 text-bark/40 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search products by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 bg-cream border border-sand/20 rounded-xl text-xs text-bark placeholder:text-bark/40 focus:outline-none focus:border-forest/40 focus:ring-1 focus:ring-forest/20 transition-all shadow-sm"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 p-1 text-bark/40 hover:text-bark rounded-full cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <Button
                variant="contained"
                size="xs"
                onClick={() => {
                  setQuickCategoryId(activeCategoryId || categories[0]?._id || "");
                  setQuickAddOpen(true);
                }}
                className="bg-forest hover:bg-forest/90 text-cream font-bold flex items-center gap-1.5 px-3.5 py-2 rounded-xl whitespace-nowrap shadow-sm text-xs cursor-pointer"
                title="Quick add a missing product"
              >
                <Plus className="w-3.5 h-3.5" /> Quick Add
              </Button>
            </div>

            {/* Category Tabs */}
            <div className="flex gap-1.5 px-4 md:px-6 py-2 flex-shrink-0 overflow-x-auto scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  className={`cat-tab text-[11px] uppercase tracking-[.15em] font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer ${activeCategoryId === cat._id && !searchQuery
                    ? "active"
                    : "text-bark/50 hover:text-forest"
                    }`}
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategoryId(cat._id);
                  }}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Menu Grid */}
            <div className="flex-1 overflow-y-auto px-4 md:px-6 pb-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-2">
                {getFilteredItems().map((item) => (
                  <div
                    key={item._id}
                    className="menu-item bg-cream border border-sand/10 rounded-xl overflow-hidden flex flex-col justify-between cursor-pointer"
                    onClick={() => handleItemClick(item)}
                  >
                    <div className="aspect-square overflow-hidden bg-sand/8">
                      <img
                        src={getImgUrl(item.img)}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-2 flex flex-col justify-between flex-1">
                      <h4 className="font-serif text-xs font-semibold text-forest leading-tight line-clamp-2 mb-1" title={item.name}>
                        {item.name}
                      </h4>
                      <span className="font-serif text-xs font-bold text-forest whitespace-nowrap mt-auto">
                        ₦{item.price}
                      </span>
                    </div>
                  </div>
                ))}

                {getFilteredItems().length === 0 && (
                  <div className="col-span-full py-12 text-center">
                    <p className="text-bark/30 text-sm">No items found</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions Bar */}
            <div className="flex items-center gap-2 px-4 md:px-6 py-3 bg-cream border-t border-sand/15 flex-shrink-0">
              <Button
                variant="ghost"
                size="xs"
                onClick={handleHoldOrder}
                className="action-btn text-bark/50 flex items-center gap-1.5 font-bold uppercase tracking-wider"
              >
                <Pause className="w-3.5 h-3.5" /> Hold
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={() =>
                  triggerToast("Use modifier panel to add notes per item")
                }
                className="action-btn text-bark/50 flex items-center gap-1.5 font-bold uppercase tracking-wider"
              >
                <MessageSquare className="w-3.5 h-3.5" /> Note
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={handleDiscountToggle}
                className={`action-btn flex items-center gap-1.5 font-bold uppercase tracking-wider ${hasDiscount ? "text-olive font-semibold bg-olive/5" : "text-bark/50"
                  }`}
              >
                <Percent className="w-3.5 h-3.5" /> Discount
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setCalculatorOpen(true)}
                className="action-btn text-bark/50 flex items-center gap-1.5 font-bold uppercase tracking-wider"
              >
                <Calculator className="w-3.5 h-3.5" /> Calc
              </Button>
              <div className="flex-1" />
              <Button
                variant="ghost"
                size="xs"
                onClick={handleVoidLastItem}
                className="action-btn text-terracotta hover:bg-terracotta/5 flex items-center gap-1.5 font-bold uppercase tracking-wider"
              >
                <XCircle className="w-3.5 h-3.5" /> Void
              </Button>
            </div>
          </div>
        )}

        {/* Right: Order Ticket Panel */}
        {!loading && (
          <div className={`w-full md:w-80 lg:w-96 bg-cream border-l border-sand/15 flex flex-col flex-shrink-0 ${mobileView === "cart" ? "flex" : "hidden md:flex"}`}>
            {/* Header */}
            <div className="px-5 py-4 border-b border-sand/10">
              {/* Back to Products on Mobile */}
              <button
                onClick={() => setMobileView("menu")}
                className="md:hidden flex items-center gap-1.5 text-xs text-bark/50 hover:text-forest transition-colors font-semibold cursor-pointer mb-3"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Products
              </button>

              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-forest">
                    Current Order
                  </h2>
                  <p className="text-[11px] text-bark/40 mt-0.5">
                    Counter {currentTableNum} · {guestCount} customer(s) · {currentUser}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handleClearOrder}
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-ivory-dark"
                  title="Clear order"
                >
                  <Trash2 className="w-4 h-4 text-bark/30" />
                </Button>
              </div>

              {/* Quick add / Search input */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1 flex items-center bg-ivory rounded-lg border border-sand/12 px-3 py-1.5 focus-within:border-forest/30">
                  <SearchIcon className="w-3.5 h-3.5 text-bark/25 mr-2" />
                  <input
                    type="text"
                    placeholder="Search items..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-transparent text-xs text-forest placeholder-bark/30 outline-none w-full border-none p-0"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="text-bark/30 hover:text-forest"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  onClick={() => {
                    setQuickCategoryId(activeCategoryId || categories[0]?._id || "");
                    setQuickAddOpen(true);
                  }}
                  className="text-[11px] text-forest hover:text-olive font-bold flex items-center gap-1 bg-olive/15 hover:bg-olive/25 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  title="Quick add a missing product"
                >
                  <Plus className="w-3.5 h-3.5" /> Quick Add
                </button>
              </div>
            </div>

            {/* Cart items list */}
            <div className="flex-1 overflow-y-auto px-5 py-3">
              {currentOrder.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <div className="w-14 h-14 rounded-2xl bg-ivory-dark flex items-center justify-center mb-4">
                    <Package className="w-6 h-6 text-sand" />
                  </div>
                  <p className="font-serif text-base text-bark/40 mb-1">
                    No items yet
                  </p>
                  <p className="text-[11px] text-bark/25 mb-4">
                    Tap products to add to order
                  </p>
                  <Button
                    variant="outlined"
                    size="sm"
                    className="md:hidden border border-sand/25 text-forest"
                    onClick={() => setMobileView("menu")}
                  >
                    Back to Products
                  </Button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {currentOrder.map((item, idx) => (
                    <div
                      key={`${item.id}-${idx}`}
                      className="order-item flex items-start gap-2.5 p-2 rounded-lg hover:bg-ivory/50 transition-colors group"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-forest leading-snug">
                            {item.name}
                          </p>
                          <button
                            onClick={() => removeItem(idx)}
                            className="opacity-0 group-hover:opacity-100 w-5 h-5 rounded flex items-center justify-center hover:bg-terracotta/10 transition-all flex-shrink-0 cursor-pointer"
                          >
                            <X className="w-3 h-3 text-terracotta/60" />
                          </button>
                        </div>
                        {item.mods.length > 0 && (
                          <p className="text-[10px] text-olive mt-0.5 font-medium">
                            {item.mods.join(" · ")}
                          </p>
                        )}
                        {item.note && (
                          <p className="text-[10px] text-bark/45 mt-0.5 italic">
                            {item.note}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        <span className="text-xs font-semibold text-forest">
                          ₦{(item.price * item.qty).toFixed(2)}
                        </span>
                        <div className="flex items-center gap-1 mt-0.5">
                          <button
                            onClick={() => updateQty(idx, -1)}
                            className="qty-btn w-6 h-6 rounded bg-ivory border border-sand/15 flex items-center justify-center text-bark/50 text-xs font-semibold cursor-pointer"
                          >
                            −
                          </button>
                          <span className="w-5 text-center text-xs font-semibold text-forest">
                            {item.qty}
                          </span>
                          <button
                            onClick={() => updateQty(idx, 1)}
                            className="qty-btn w-6 h-6 rounded bg-ivory border border-sand/15 flex items-center justify-center text-bark/50 text-xs font-semibold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Totals */}
            {currentOrder.length > 0 && (
              <div className="px-5 py-4 border-t border-sand/10 bg-cream/80">
                <div className="space-y-1.5 mb-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-bark/50 font-medium">Subtotal</span>
                    <span className="text-forest font-semibold">
                      ₦{getSubtotal.toFixed(2)}
                    </span>
                  </div>
                  {hasDiscount && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-olive font-semibold">
                        Discount (10%)
                      </span>
                      <span className="text-olive font-bold">
                        -₦{discountAmount.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-bark/50 font-medium">
                      Handling Fee (12.5%)
                    </span>
                    <span className="text-forest font-semibold">
                      ₦{serviceCharge.toFixed(2)}
                    </span>
                  </div>
                  <div className="h-px bg-sand/15 my-2" />
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-forest">Total</span>
                    <span className="font-serif text-2xl font-bold text-forest">
                      ₦{totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Payment Button */}
                <div className="mt-4">
                  <Button
                    variant="contained"
                    className="w-full py-3.5 bg-forest text-cream font-bold text-sm shadow-md hover:bg-forest/95 transition-all cursor-pointer"
                    onClick={() => handleOpenPayment("full")}
                    icon={<CreditCard className="w-4 h-4" />}
                  >
                    Pay ₦{totalAmount.toFixed(2)}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ==================
          Table Map Modal
         ================== */}
      <Dialog
        isOpen={tableMapOpen}
        onClose={() => setTableMapOpen(false)}
        title="Order Stations"
        className="max-w-4xl"
      >
        <div className="flex flex-col h-[70vh]">
          <div className="pb-3 border-b border-sand/10">
            <p className="text-xs text-bark/40">
              Store Layout · 4 active, 8 available
            </p>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-5 py-3 border-b border-sand/8 flex-shrink-0">
            <span className="flex items-center gap-1.5 text-[10px] text-bark/50">
              <span className="w-3 h-3 rounded bg-olive/20 border border-olive/30" />{" "}
              Available
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-bark/50">
              <span className="w-3 h-3 rounded bg-forest border border-forest" />{" "}
              Occupied
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-bark/50">
              <span className="w-3 h-3 rounded bg-terracotta/20 border border-terracotta/30" />{" "}
              Reserved
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-bark/50">
              <span className="w-3 h-3 rounded bg-sand/20 border border-sand/30" />{" "}
              Dirty
            </span>
          </div>

          {/* Table Grid layout */}
          <div className="flex-1 overflow-y-auto py-6">
            <div className="max-w-2xl mx-auto">
              <p className="text-[9px] uppercase tracking-[0.25em] text-sand font-bold mb-3">
                — Front Counters —
              </p>
              <div className="flex flex-wrap gap-4 mb-8">
                {initialTables.slice(0, 6).map((tbl) => {
                  const isCurrent = tbl.num === currentTableNum;
                  let colorClass = "bg-olive/15 border-olive/25 text-olive";
                  if (tbl.status === "occupied") {
                    colorClass = "bg-forest border-forest text-cream";
                  } else if (tbl.status === "reserved") {
                    colorClass = "bg-terracotta/12 border-terracotta/20 text-terracotta";
                  } else if (tbl.status === "dirty") {
                    colorClass = "bg-sand/15 border-sand/25 text-bark/40";
                  }

                  return (
                    <div
                      key={tbl.num}
                      onClick={() => handleSelectTable(tbl.num)}
                      className={`table-dot w-20 h-20 rounded-xl flex flex-col items-center justify-center cursor-pointer border-2 shadow-sm relative ${colorClass} ${isCurrent
                        ? "ring-2 ring-terracotta/40 ring-offset-2 ring-offset-ivory"
                        : ""
                        }`}
                    >
                      <span className="font-serif text-lg font-bold">
                        {tbl.num}
                      </span>
                      <span className="text-[8px] uppercase tracking-wider opacity-70">
                        {tbl.seats} slots
                      </span>
                      {isCurrent && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-terracotta rounded-full text-[8px] text-cream font-bold flex items-center justify-center">
                          ✓
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <p className="text-[9px] uppercase tracking-[0.25em] text-sand font-bold mb-3">
                — Main Floor —
              </p>
              <div className="flex flex-wrap gap-4 mb-8">
                {initialTables.slice(6, 10).map((tbl) => {
                  const isCurrent = tbl.num === currentTableNum;
                  let colorClass = "bg-olive/15 border-olive/25 text-olive";
                  if (tbl.status === "occupied") {
                    colorClass = "bg-forest border-forest text-cream";
                  } else if (tbl.status === "reserved") {
                    colorClass = "bg-terracotta/12 border-terracotta/20 text-terracotta";
                  } else if (tbl.status === "dirty") {
                    colorClass = "bg-sand/15 border-sand/25 text-bark/40";
                  }

                  return (
                    <div
                      key={tbl.num}
                      onClick={() => handleSelectTable(tbl.num)}
                      className={`table-dot w-24 h-24 rounded-xl flex flex-col items-center justify-center cursor-pointer border-2 shadow-sm relative ${colorClass} ${isCurrent
                        ? "ring-2 ring-terracotta/40 ring-offset-2 ring-offset-ivory"
                        : ""
                        }`}
                    >
                      <span className="font-serif text-xl font-bold">
                        {tbl.num}
                      </span>
                      <span className="text-[8px] uppercase tracking-wider opacity-70">
                        {tbl.seats} slots
                      </span>
                      {isCurrent && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-terracotta rounded-full text-[8px] text-cream font-bold flex items-center justify-center">
                          ✓
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <p className="text-[9px] uppercase tracking-[0.25em] text-sand font-bold mb-3">
                — Back Office —
              </p>
              <div className="flex flex-wrap gap-4">
                {initialTables.slice(10, 12).map((tbl) => {
                  const isCurrent = tbl.num === currentTableNum;
                  let colorClass = "bg-olive/15 border-olive/25 text-olive";
                  if (tbl.status === "occupied") {
                    colorClass = "bg-forest border-forest text-cream";
                  } else if (tbl.status === "reserved") {
                    colorClass = "bg-terracotta/12 border-terracotta/20 text-terracotta";
                  } else if (tbl.status === "dirty") {
                    colorClass = "bg-sand/15 border-sand/25 text-bark/40";
                  }

                  return (
                    <div
                      key={tbl.num}
                      onClick={() => handleSelectTable(tbl.num)}
                      className={`table-dot w-20 h-20 rounded-xl flex flex-col items-center justify-center cursor-pointer border-2 shadow-sm relative ${colorClass} ${isCurrent
                        ? "ring-2 ring-terracotta/40 ring-offset-2 ring-offset-ivory"
                        : ""
                        }`}
                    >
                      <span className="font-serif text-lg font-bold">
                        {tbl.num}
                      </span>
                      <span className="text-[8px] uppercase tracking-wider opacity-70">
                        {tbl.seats} slots
                      </span>
                      {isCurrent && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-terracotta rounded-full text-[8px] text-cream font-bold flex items-center justify-center">
                          ✓
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </Dialog>

      {/* ==================
          Modifier Modal
         ================== */}
      <Dialog
        isOpen={modifierModalOpen}
        onClose={() => setModifierModalOpen(false)}
        title={pendingItem?.name || "Item Modifications"}
      >
        <div className="space-y-4">
          <div>
            <p className="text-xs text-bark/50">
              Base Price: ₦{pendingItem?.price.toFixed(2)}
            </p>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-bark/40 font-semibold mb-2">
              Product Options
            </p>
            <div className="flex flex-wrap gap-1.5">
              {modifierOptions.map((mod) => {
                const isSelected = selectedMods.includes(mod);
                return (
                  <button
                    key={mod}
                    onClick={() => toggleModChip(mod)}
                    className={`modifier-chip text-[11px] px-3 py-1.5 rounded-full border border-sand/20 bg-white/40 font-medium ${isSelected
                      ? "selected"
                      : "text-bark/50 hover:border-sand/40"
                      }`}
                  >
                    {mod}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <TextField
              label="Order Notes"
              type="textarea"
              placeholder="e.g. fragile, gift wrap, urgent dispatch..."
              value={pendingNote}
              onChange={(e) => setPendingNote(e.target.value)}
              rows={2}
            />
          </div>

          <div className="pt-2">
            <Button
              variant="contained"
              className="w-full py-3 font-semibold"
              onClick={handleConfirmModifier}
              icon={<Plus className="w-4 h-4" />}
            >
              Add to Order
            </Button>
          </div>
        </div>
      </Dialog>

      {/* ==================
          Held Orders Modal
         ================== */}
      <Dialog
        isOpen={heldModalOpen}
        onClose={() => setHeldModalOpen(false)}
        title="Held Orders"
      >
        <div className="space-y-3 max-h-[50vh] overflow-y-auto py-2">
          {heldOrders.length === 0 ? (
            <p className="text-center text-bark/30 text-sm py-4">
              No held orders
            </p>
          ) : (
            heldOrders.map((held, idx) => (
              <div
                key={held._id}
                onClick={() => handleRecallHeld(idx)}
                className="flex items-center gap-3 p-3 rounded-xl bg-ivory border border-sand/12 cursor-pointer hover:border-sand/25 transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-sand/10 flex items-center justify-center flex-shrink-0">
                  <PauseCircle className="w-5 h-5 text-sand" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-forest">
                    Counter {held.tableNum} · {held.items?.length || 0} items
                  </p>
                  <p className="text-[10px] text-bark/40 font-medium mt-0.5">
                    Order #{held.orderNumber} · Held at {new Date(held.createdAt).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" })} · ₦{held.total.toFixed(2)}
                  </p>
                </div>
                <button
                  className="w-7 h-7 rounded-lg hover:bg-terracotta/10 flex items-center justify-center transition-colors cursor-pointer"
                  onClick={(e) => handleDeleteHeld(idx, e)}
                >
                  <Trash2 className="w-4 h-4 text-terracotta/60" />
                </button>
              </div>
            ))
          )}
        </div>
      </Dialog>

      {/* ==================
          Payment Modal
         ================== */}
      <Dialog
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        title={payMode === "split" ? "Split Payment" : "Payment"}
      >
        <div className="space-y-5">
          <div className="text-center bg-ivory/30 p-4 rounded-xl border border-sand/10">
            <p className="text-xs text-bark/40 mb-1">
              {payMode === "split" ? "Amount per person (Split half)" : "Total amount"}
            </p>
            <p className="font-serif text-3xl font-bold text-forest">
              ₦{(payMode === "split" ? totalAmount / 2 : totalAmount).toFixed(2)}
            </p>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-bark/40 font-semibold mb-2">
              Payment Method
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {["Card", "Cash", "Apple Pay", "Voucher"].map((method) => {
                const isSelected = payMethod === method;
                return (
                  <div
                    key={method}
                    onClick={() => setPayMethod(method)}
                    className={`pay-method flex items-center gap-3 p-3.5 rounded-xl border border-sand/15 bg-white/40 cursor-pointer ${isSelected ? "selected" : ""
                      }`}
                  >
                    <div className="pay-dot w-4 h-4 rounded-full border-2 border-sand/30 flex items-center justify-center flex-shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-forest">
                        {method}
                      </span>
                      <span className="text-[10px] text-bark/35 font-medium leading-none mt-0.5">
                        {method === "Card"
                          ? "Contactless"
                          : method === "Cash"
                            ? "Exact/change"
                            : method === "Apple Pay"
                              ? "Tap to pay"
                              : "Apply credit"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-bark/40 font-semibold mb-2">
              Add Tip
            </p>
            <div className="flex gap-2">
              {[0, 10, 12.5, 15].map((pct) => {
                const isSelected = tipPercent === pct;
                return (
                  <button
                    key={pct}
                    onClick={() => {
                      setTipPercent(pct);
                      setCustomTipVal("");
                    }}
                    className={`flex-1 text-xs py-2.5 rounded-lg border font-medium transition-all cursor-pointer ${isSelected
                      ? "border-olive bg-olive/5 text-olive"
                      : "border-sand/15 text-bark/50 hover:border-olive hover:text-olive"
                      }`}
                  >
                    {pct === 0 ? "None" : `${pct}%`}
                  </button>
                );
              })}
              <button
                onClick={() => setTipPercent(-1)}
                className={`flex-1 text-xs py-2.5 rounded-lg border font-medium transition-all cursor-pointer ${tipPercent === -1
                  ? "border-olive bg-olive/5 text-olive"
                  : "border-sand/15 text-bark/50 hover:border-olive hover:text-olive"
                  }`}
              >
                Custom
              </button>
            </div>

            {tipPercent === -1 && (
              <div className="mt-3">
                <TextField
                  type="number"
                  startAdornment="₦"
                  placeholder="0.00"
                  value={customTipVal}
                  onChange={(e) => setCustomTipVal(e.target.value)}
                />
              </div>
            )}
          </div>

          {/* Cash input details */}
          {payMethod === "Cash" && (
            <div className="bg-cream/40 p-4 rounded-xl border border-sand/10 space-y-3">
              <p className="text-[10px] uppercase tracking-[0.2em] text-bark/40 font-semibold">
                Cash Received
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[10, 20, 50, 100].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setCashReceived(amt)}
                    className="num-key py-2 rounded-lg bg-ivory border border-sand/12 text-xs font-semibold text-forest cursor-pointer"
                  >
                    ₦{amt}
                  </button>
                ))}
                <button
                  onClick={() => setCashReceived(totalAmount)}
                  className="num-key col-span-2 py-2 rounded-lg bg-ivory border border-sand/12 text-xs font-semibold text-forest cursor-pointer"
                >
                  Exact Amount
                </button>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-ivory border border-sand/12">
                <span className="text-xs text-bark/40 font-medium">
                  Change due
                </span>
                <span className="font-serif text-lg font-bold text-forest">
                  ₦{changeDue.toFixed(2)}
                </span>
              </div>
            </div>
          )}

          <div className="pt-2">
            <Button
              variant="contained"
              className="w-full py-4 font-bold text-cream bg-forest"
              onClick={handleConfirmPayment}
              icon={<Check className="w-4 h-4" />}
            >
              Confirm Payment
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Floating View Order FAB for Mobile */}
      {currentOrder.length > 0 && mobileView === "menu" && (
        <button
          onClick={() => setMobileView("cart")}
          className="md:hidden fixed bottom-6 right-6 z-40 bg-forest text-cream font-semibold px-4 py-3.5 rounded-full shadow-2xl flex items-center gap-2 active:scale-95 transition-transform cursor-pointer border border-forest-light"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>View Order ({currentOrder.reduce((sum, item) => sum + item.qty, 0)})</span>
          <span className="bg-white/20 px-2 py-0.5 rounded text-[10px] font-mono font-bold">
            ₦{totalAmount.toFixed(0)}
          </span>
        </button>
      )}

      {/* ==================
          Toast / SnackBar
         ================== */}
      <Snackbar
        open={snackbarOpen}
        message={snackbarMsg}
        onClose={() => setSnackbarOpen(false)}
      />
      {/* ==================
          Calculator Modal
         ================== */}
      <Dialog
        isOpen={calculatorOpen}
        onClose={() => setCalculatorOpen(false)}
        title="POS Calculator"
        className="max-w-xs"
      >
        <div className="space-y-3">
          {/* Display screen */}
          <div className="bg-forest text-cream p-3.5 rounded-xl text-right">
            <div className="text-[10px] uppercase tracking-wider text-cream/50 min-h-[16px]">
              {prevVal !== null && operation ? `${prevVal} ${operation}` : " "}
            </div>
            <div className="font-serif text-2xl font-bold tracking-tight overflow-x-auto scrollbar-none">
              {calcDisplay}
            </div>
          </div>

          {/* Quick Cash Change Assistant */}
          {totalAmount > 0 && (
            <div className="bg-sand/10 border border-sand/15 p-2.5 rounded-xl text-xs space-y-1.5">
              <div className="flex justify-between text-bark/60">
                <span>Order Total:</span>
                <span className="font-bold text-forest">₦{totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-forest font-semibold pt-1 border-t border-sand/15">
                <span>Change Due:</span>
                <span className={`font-bold ${parseFloat(calcDisplay) >= totalAmount ? "text-olive" : "text-terracotta"}`}>
                  ₦{Math.max(0, parseFloat(calcDisplay) - totalAmount).toFixed(2)}
                </span>
              </div>
              <div className="flex gap-1 pt-1">
                {[1000, 2000, 5000, 10000].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => {
                      setCalcDisplay(String(amt));
                      setPrevVal(null);
                      setOperation(null);
                      setClearNext(false);
                    }}
                    className="flex-1 py-1 bg-white border border-sand/20 rounded text-[10px] font-semibold text-bark/70 hover:bg-forest hover:text-cream transition-colors cursor-pointer"
                  >
                    ₦{amt.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Keypad */}
          <div className="grid grid-cols-4 gap-1.5">
            {[
              "C", "⌫", "%", "÷",
              "7", "8", "9", "×",
              "4", "5", "6", "-",
              "1", "2", "3", "+",
              "0", "00", ".", "="
            ].map((key) => {
              let btnClass = "bg-white border border-sand/20 text-bark font-semibold hover:bg-sand/10";
              if (key === "C") btnClass = "bg-terracotta/10 border-terracotta/20 text-terracotta font-bold hover:bg-terracotta/20";
              if (key === "⌫") btnClass = "bg-sand/15 text-bark/70 font-bold hover:bg-sand/25";
              if (["+", "-", "×", "÷", "%"].includes(key)) btnClass = "bg-olive/15 border-olive/30 text-olive font-bold text-sm hover:bg-olive/25";
              if (key === "=") btnClass = "bg-forest border-forest text-cream font-bold text-base hover:bg-forest/90";

              return (
                <button
                  key={key}
                  onClick={() => handleCalcBtn(key)}
                  className={`py-2.5 rounded-lg text-xs transition-all cursor-pointer select-none active:scale-95 ${btnClass}`}
                >
                  {key}
                </button>
              );
            })}
          </div>
        </div>
      </Dialog>

      {/* ==================
          Quick Add Product Modal
         ================== */}
      <Dialog
        isOpen={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        title="Quick Add Product"
        className="max-w-md"
      >
        <form onSubmit={handleQuickAddSubmit} className="space-y-4">
          <p className="text-xs text-bark/60">
            Quickly add a missing product to your store catalog and insert it directly into the active order ticket.
          </p>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.15em] font-bold text-forest mb-1">
              Product Name *
            </label>
            <TextField
              placeholder="e.g. Fresh Orange Juice, Golden Crust Loaf"
              value={quickName}
              onChange={(e) => setQuickName(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] uppercase tracking-[0.15em] font-bold text-forest mb-1">
                Price (₦) *
              </label>
              <TextField
                type="number"
                step="0.01"
                startAdornment="₦"
                placeholder="0.00"
                value={quickPrice}
                onChange={(e) => setQuickPrice(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.15em] font-bold text-forest mb-1">
                Category
              </label>
              <select
                value={quickCategoryId}
                onChange={(e) => setQuickCategoryId(e.target.value)}
                className="w-full h-10 px-3 py-2 bg-cream border border-sand/20 rounded-xl text-xs text-bark focus:outline-none focus:border-forest/40 focus:ring-1 focus:ring-forest/20"
              >
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.15em] font-bold text-forest mb-1.5">
              Product Image
            </label>
            <div className="flex gap-2 mb-2">
              <button
                type="button"
                onClick={() => setQuickImageTab("preset")}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  quickImageTab === "preset"
                    ? "bg-forest text-cream"
                    : "bg-sand/15 text-bark/60 hover:text-forest"
                }`}
              >
                Presets
              </button>
              <button
                type="button"
                onClick={() => setQuickImageTab("upload")}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  quickImageTab === "upload"
                    ? "bg-forest text-cream"
                    : "bg-sand/15 text-bark/60 hover:text-forest"
                }`}
              >
                Upload File
              </button>
              <button
                type="button"
                onClick={() => setQuickImageTab("url")}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  quickImageTab === "url"
                    ? "bg-forest text-cream"
                    : "bg-sand/15 text-bark/60 hover:text-forest"
                }`}
              >
                Image URL
              </button>
            </div>

            {quickImageTab === "preset" && (
              <div className="grid grid-cols-4 gap-2">
                {quickImagePresets.map((preset) => {
                  const isSelected = quickImage === preset.url;
                  return (
                    <div
                      key={preset.name}
                      onClick={() => setQuickImage(preset.url)}
                      className={`relative aspect-square rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                        isSelected
                          ? "border-forest ring-2 ring-forest/30 shadow-md"
                          : "border-sand/20 hover:border-sand/40 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={preset.url}
                        alt={preset.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-0 inset-x-0 bg-black/60 text-cream text-[8px] p-0.5 text-center truncate">
                        {preset.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {quickImageTab === "upload" && (
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleQuickImageUpload}
                  className="hidden"
                  id="quick-image-upload-input"
                />
                <label
                  htmlFor="quick-image-upload-input"
                  className="flex-1 py-3 px-4 border-2 border-dashed border-sand/30 hover:border-forest/40 rounded-xl bg-ivory/50 hover:bg-ivory text-center cursor-pointer transition-colors"
                >
                  <Upload className="w-4 h-4 mx-auto mb-1 text-forest" />
                  <span className="text-xs font-semibold text-forest">Click to choose image file</span>
                  <p className="text-[10px] text-bark/40">PNG, JPG, WebP up to 5MB</p>
                </label>
              </div>
            )}

            {quickImageTab === "url" && (
              <TextField
                placeholder="https://example.com/image.jpg"
                value={quickImage}
                onChange={(e) => setQuickImage(e.target.value)}
              />
            )}

            {/* Preview Box */}
            <div className="mt-3 flex items-center gap-3 p-2 rounded-xl bg-ivory/60 border border-sand/15">
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-sand/10 flex-shrink-0 border border-sand/20">
                <img
                  src={getImgUrl(quickImage || quickImagePresets[0].url)}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-forest truncate">
                  {quickName || "Product Name"}
                </p>
                <p className="text-[11px] font-mono text-olive font-bold">
                  ₦{parseFloat(quickPrice) > 0 ? parseFloat(quickPrice).toFixed(2) : "0.00"}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-sand/15">
            <Button
              type="button"
              variant="outlined"
              size="sm"
              onClick={() => setQuickAddOpen(false)}
              disabled={quickSaving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              size="sm"
              className="bg-forest text-cream font-bold px-4 py-2 cursor-pointer"
              disabled={quickSaving}
              icon={quickSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            >
              {quickSaving ? "Creating..." : "Save & Add to Order"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
