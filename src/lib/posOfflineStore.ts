// ============================================================
// POS Offline Store — localStorage-based caching & queue layer
// ============================================================

const KEYS = {
  categories: "pos_cache_categories",
  products: "pos_cache_products",
  settings: "pos_cache_settings",
  timestamp: "pos_cache_timestamp",
  heldOrders: "pos_cache_held_orders",
  pendingOrders: "pos_pending_orders", // Queue of pending API requests/actions
  offlineOrderSeq: "pos_offline_order_seq",
} as const;

// ---------- Catalog Cache ----------

export interface CachedSettings {
  businessName?: string;
}

export function cachePOSData(
  categories: { _id: string; name: string }[],
  products: { _id: string; name: string; price: number; img: string; desc: string; categoryId: string }[],
  settings: CachedSettings
) {
  try {
    localStorage.setItem(KEYS.categories, JSON.stringify(categories));
    localStorage.setItem(KEYS.products, JSON.stringify(products));
    localStorage.setItem(KEYS.settings, JSON.stringify(settings));
    localStorage.setItem(KEYS.timestamp, new Date().toISOString());
  } catch (e) {
    console.warn("[POS Offline] Failed to cache data:", e);
  }
}

export function getCachedPOSData(): {
  categories: { _id: string; name: string }[];
  products: { _id: string; name: string; price: number; img: string; desc: string; categoryId: string }[];
  settings: CachedSettings;
  cachedAt: string | null;
} | null {
  try {
    const cats = localStorage.getItem(KEYS.categories);
    const prods = localStorage.getItem(KEYS.products);
    if (!cats || !prods) return null;

    return {
      categories: JSON.parse(cats),
      products: JSON.parse(prods),
      settings: JSON.parse(localStorage.getItem(KEYS.settings) || "{}"),
      cachedAt: localStorage.getItem(KEYS.timestamp),
    };
  } catch (e) {
    console.warn("[POS Offline] Failed to read cache:", e);
    return null;
  }
}

export function getCacheAge(): string | null {
  const ts = localStorage.getItem(KEYS.timestamp);
  if (!ts) return null;
  const diff = Date.now() - new Date(ts).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m ago`;
}

// ---------- Held Orders Cache ----------

export function cacheHeldOrders(heldOrders: any[]) {
  try {
    localStorage.setItem(KEYS.heldOrders, JSON.stringify(heldOrders));
  } catch (e) {
    console.warn("[POS Offline] Failed to cache held orders:", e);
  }
}

export function getCachedHeldOrders(): any[] {
  try {
    const raw = localStorage.getItem(KEYS.heldOrders);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// ---------- Pending Action Queue ----------

export interface PendingAction {
  localId: string;
  url: string;
  method: "POST" | "DELETE";
  body?: any;
  createdAt: string;
}

function readQueue(): PendingAction[] {
  try {
    const raw = localStorage.getItem(KEYS.pendingOrders);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeQueue(queue: PendingAction[]) {
  localStorage.setItem(KEYS.pendingOrders, JSON.stringify(queue));
}

/**
 * Queues a pending action. If it is an update or payment for a local offline order (recalledOrderId starts with 'off_'),
 * we find the original POST action in the queue and update its body directly to avoid duplicate database documents.
 */
export function queueOfflineAction(action: { url: string; method: "POST" | "DELETE"; body?: any }): string {
  const localId = `off_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const queue = readQueue();

  const recalledOrderId = action.body?.recalledOrderId;
  
  if (recalledOrderId && recalledOrderId.startsWith("off_")) {
    // Check if there is an existing POST action in the queue for this offline order
    const existingIdx = queue.findIndex((a) => a.localId === recalledOrderId && a.method === "POST");
    
    if (existingIdx > -1) {
      if (action.method === "POST") {
        // Update the existing queue item with the new body/status (e.g. Paid or new items)
        // Keep the original localId so future edits/payments can still reference it!
        const updatedBody = { ...action.body };
        // If we are paying, we keep or clear recalledOrderId accordingly, but server-side it will be a new order.
        // Wait, if it was created offline as Held, and now paid, we don't need a recalledOrderId on the server anymore
        // because it was never saved to the server database in the first place! So we delete it to prevent server lookup.
        delete updatedBody.recalledOrderId;
        
        queue[existingIdx].body = updatedBody;
        writeQueue(queue);
        return recalledOrderId; // Return same ID to maintain state linkage
      } else if (action.method === "DELETE") {
        // If the user voids/deletes a local offline held order, we can discard the POST action entirely!
        queue.splice(existingIdx, 1);
        writeQueue(queue);
        return recalledOrderId;
      }
    }
  }

  // Otherwise, add a new action
  queue.push({
    localId,
    url: action.url,
    method: action.method,
    body: action.body,
    createdAt: new Date().toISOString()
  });
  
  writeQueue(queue);
  return localId;
}

export function getPendingActions(): PendingAction[] {
  return readQueue();
}

export function removePendingAction(localId: string) {
  const queue = readQueue().filter((a) => a.localId !== localId);
  writeQueue(queue);
}

export function clearPendingActions() {
  localStorage.removeItem(KEYS.pendingOrders);
}

export function getPendingCount(): number {
  return readQueue().length;
}

// ---------- Offline Order Number ----------

export function getOfflineOrderNumber(): number {
  try {
    const seq = parseInt(localStorage.getItem(KEYS.offlineOrderSeq) || "5000", 10);
    const next = seq + 1;
    localStorage.setItem(KEYS.offlineOrderSeq, next.toString());
    return next;
  } catch {
    return 5000 + Math.floor(Math.random() * 1000);
  }
}
