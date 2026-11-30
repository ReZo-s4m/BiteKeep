"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X, Undo2 } from "lucide-react";
import type {
  ActivityEvent,
  Category,
  ExtractedGroceryItem,
  InventoryItem,
  KitchenBehaviorEvent,
  KitchenMemory,
  Recipe,
  RescuePlan,
  RescuePlanMeal,
  RescueIngredientTarget,
  ShoppingItem,
  UserSettings,
} from "@/lib/schemas";
import {
  DEFAULT_SETTINGS,
  SAMPLE_RECIPES,
  getInitialActivity,
  getInitialBehaviorEvents,
  getInitialInventory,
  getInitialKitchenMemory,
  getInitialRescuePlan,
  getInitialShoppingList,
  isoDateOffset,
  resolveFoodImage,
} from "@/lib/sample-data";
import { daysUntilExpiry, findMatchingInventoryItem } from "@/lib/kitchen-utils";
import {
  aggregateKitchenMemory,
  generateMultiDayRescuePlan,
} from "@/lib/rescue-engine";

const STORAGE_KEY = "freshtrack_state_v1";

interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "error" | "info";
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface KitchenStats {
  consumedCount: number;
  wastedCount: number;
  frequentlyUsed: Record<string, number>;
}

interface UndoAction {
  id: string;
  description: string;
  expiresAt: number;
  revert: () => void;
}

interface PersistedState {
  inventory: InventoryItem[];
  shoppingList: ShoppingItem[];
  activities: ActivityEvent[];
  savedRecipeIds: string[];
  settings: UserSettings;
  stats: KitchenStats;
  rescuePlans: RescuePlan[];
  activeRescuePlanId: string | null;
  behaviorEvents: KitchenBehaviorEvent[];
  kitchenMemory: KitchenMemory;
}

interface KitchenContextValue {
  hydrated: boolean;
  inventory: InventoryItem[];
  recipes: Recipe[];
  shoppingList: ShoppingItem[];
  activities: ActivityEvent[];
  savedRecipeIds: string[];
  settings: UserSettings;
  stats: KitchenStats;
  rescuePlans: RescuePlan[];
  activeRescuePlan: RescuePlan | null;
  behaviorEvents: KitchenBehaviorEvent[];
  kitchenMemory: KitchenMemory;
  isVoiceModalOpen: boolean;
  setIsVoiceModalOpen: (open: boolean) => void;
  voiceInitialTranscript: string;
  openVoiceWithPrompt: (prompt?: string) => void;
  isCopilotOpen: boolean;
  setIsCopilotOpen: (open: boolean) => void;
  copilotInitialPrompt: string;
  openCopilotWithPrompt: (prompt?: string) => void;
  addInventoryItems: (items: ExtractedGroceryItem[]) => void;
  addSingleInventoryItem: (
    item: Omit<InventoryItem, "id" | "updatedAt" | "isSample">
  ) => void;
  updateInventoryItem: (id: string, patch: Partial<InventoryItem>) => void;
  removeInventoryItem: (id: string, wasted?: boolean) => void;
  consumeInventoryItem: (idOrName: string, amount?: number) => boolean;
  addShoppingItem: (item: {
    name: string;
    quantity: number;
    unit: string;
    category: Category;
    addedFromRecipe?: string;
  }) => void;
  toggleShoppingPurchased: (id: string) => void;
  removeShoppingItem: (id: string) => void;
  convertPurchasedToInventory: () => number;
  toggleSaveRecipe: (recipeId: string) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  resetDemoData: () => void;
  showToast: (toast: Omit<ToastMessage, "id">) => void;
  // Rescue Engine & Memory Actions
  createRescuePlan: (targetDays?: number, title?: string) => RescuePlan;
  activateRescuePlan: (planId: string) => void;
  completeRescueMeal: (
    mealId: string,
    deductions?: Array<{ inventoryItemId: string; quantityDeducted: number }>
  ) => { success: boolean; message: string };
  recordBehaviorEvent: (
    event: Omit<KitchenBehaviorEvent, "id" | "timestamp">
  ) => void;
  restoreZeroWasteStreak: () => void;
  useStreakFreeze: () => boolean;
  canUndo: boolean;
  lastUndoDescription: string | null;
  undoLastAction: () => boolean;
  backendStatus: "connected" | "connecting" | "offline";
  checkBackendConnection: () => Promise<boolean>;
}

const KitchenContext = createContext<KitchenContextValue | null>(null);

function createDefaultState(): PersistedState {
  const initialPlan = getInitialRescuePlan();
  return {
    inventory: getInitialInventory(),
    shoppingList: getInitialShoppingList(),
    activities: getInitialActivity(),
    savedRecipeIds: ["spinach-paneer-curry"],
    settings: DEFAULT_SETTINGS,
    stats: {
      consumedCount: 0,
      wastedCount: 0,
      frequentlyUsed: {},
    },
    rescuePlans: [initialPlan],
    activeRescuePlanId: initialPlan.id,
    behaviorEvents: getInitialBehaviorEvents(),
    kitchenMemory: getInitialKitchenMemory(),
  };
}

function createEmptyInitialState(): PersistedState {
  const initialPlan = getInitialRescuePlan();
  return {
    inventory: [],
    shoppingList: [],
    activities: [],
    savedRecipeIds: ["spinach-paneer-curry"],
    settings: DEFAULT_SETTINGS,
    stats: {
      consumedCount: 0,
      wastedCount: 0,
      frequentlyUsed: {},
    },
    rescuePlans: [initialPlan],
    activeRescuePlanId: initialPlan.id,
    behaviorEvents: [],
    kitchenMemory: getInitialKitchenMemory(),
  };
}

export function KitchenProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<PersistedState>(createDefaultState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [undoStack, setUndoStack] = useState<UndoAction[]>([]);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [voiceInitialTranscript, setVoiceInitialTranscript] = useState("");
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [copilotInitialPrompt, setCopilotInitialPrompt] = useState("");

  const showToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newToast: ToastMessage = { ...toast, id };
    setToasts((prev) => [...prev.slice(-3), newToast]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const pushUndoAction = useCallback(
    (description: string, revert: () => void) => {
      const id = `undo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const action: UndoAction = {
        id,
        description,
        expiresAt: Date.now() + 10000,
        revert,
      };
      setUndoStack((prev) => [action, ...prev.slice(0, 4)]);
      return id;
    },
    []
  );

  const undoLastAction = useCallback((): boolean => {
    let executed = false;
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const [latest, ...rest] = prev;
      if (Date.now() <= latest.expiresAt + 2000) {
        latest.revert();
        executed = true;
        showToast({
          title: "Action Undone",
          description: latest.description,
          variant: "info",
        });
      }
      return rest;
    });
    return executed;
  }, [showToast]);

  const [backendStatus, setBackendStatus] = useState<"connected" | "connecting" | "offline">("connecting");

  const checkBackendConnection = useCallback(async (): Promise<boolean> => {
    setBackendStatus("connecting");
    try {
      const res = await fetch("http://localhost:4000/api/state", {
        signal: AbortSignal.timeout(2500),
      });
      if (res.ok) {
        const payload = await res.json();
        if (payload?.ok && payload.data) {
          const remote = payload.data;
          setState((prev) => ({
            ...prev,
            ...remote,
            inventory: remote.inventory ?? prev.inventory,
            shoppingList: remote.shoppingList ?? prev.shoppingList,
            activities: remote.activities ?? prev.activities,
            settings: { ...prev.settings, ...(remote.settings ?? {}) },
          }));
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(remote));
          } catch {}
        }
        setBackendStatus("connected");
        return true;
      }
      setBackendStatus("offline");
      return false;
    } catch {
      setBackendStatus("offline");
      return false;
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setState((prev) => ({ ...prev, ...parsed }));
      }
    } catch {}
    setHydrated(true);

    checkBackendConnection()
      .then((connected) => {
        if (!connected && isMounted) {
          setBackendStatus("offline");
        }
      })
      .catch(() => {
        if (isMounted) setBackendStatus("offline");
      });

    return () => {
      isMounted = false;
    };
  }, [checkBackendConnection]);

  // Synchronize state with independent backend server (http://localhost:4000)
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}

    if (backendStatus !== "connected") return;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch("http://localhost:4000/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state),
        signal: controller.signal,
      }).catch(() => {
        // network sync
      });
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [state, hydrated, backendStatus]);

  const pushActivity = (
    prev: ActivityEvent[],
    type: ActivityEvent["type"],
    message: string
  ): ActivityEvent[] => {
    const event: ActivityEvent = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      message,
      timestamp: new Date().toISOString(),
      isSample: false,
    };
    return [event, ...prev.slice(0, 49)];
  };

  const openVoiceWithPrompt = useCallback((prompt?: string) => {
    setVoiceInitialTranscript(prompt || "");
    setIsVoiceModalOpen(true);
  }, []);

  const openCopilotWithPrompt = useCallback((prompt?: string) => {
    setCopilotInitialPrompt(prompt || "");
    setIsCopilotOpen(true);
  }, []);

  const addInventoryItems = useCallback(
    (items: ExtractedGroceryItem[]) => {
      if (items.length === 0) return;
      const now = new Date().toISOString();
      let prevInventorySnapshot: InventoryItem[] = [];

      setState((prev) => {
        prevInventorySnapshot = prev.inventory;
        const nextInventory = [...prev.inventory];

        for (const item of items) {
          // Match by name AND same expiry date so different expiry batches don't overlap
          const exactBatchIndex = nextInventory.findIndex(
            (i) =>
              i.name.toLowerCase() === item.name.toLowerCase() &&
              (i.expiryDate || "") === (item.expiryDate || "")
          );

          if (exactBatchIndex >= 0) {
            const existing = nextInventory[exactBatchIndex];
            nextInventory[exactBatchIndex] = {
              ...existing,
              quantity: existing.quantity + item.quantity,
              updatedAt: now,
              isSample: false,
            };
          } else {
            // Reuse image from any existing item with the same name if available
            const existingSameName = nextInventory.find(
              (i) => i.name.toLowerCase() === item.name.toLowerCase() && i.image
            );
            nextInventory.unshift({
              id: item.id || `inv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              name: item.name,
              quantity: item.quantity,
              unit: item.unit,
              category: item.category,
              storage: item.storage,
              purchaseDate: isoDateOffset(0),
              expiryDate: item.expiryDate,
              isEstimatedExpiry: item.isEstimatedExpiry,
              image: existingSameName?.image || resolveFoodImage(item.name),
              isSample: false,
              isLeftover: item.category === "Cooked Leftovers",
              updatedAt: now,
            });
          }
        }

        const summary = items
          .map((i) => `${i.quantity} ${i.unit} ${i.name}`)
          .join(", ");

        return {
          ...prev,
          inventory: nextInventory,
          activities: pushActivity(prev.activities, "added", `Added ${summary}`),
        };
      });

      const revertAdd = () => {
        setState((curr) => ({ ...curr, inventory: prevInventorySnapshot }));
      };

      pushUndoAction(
        `Added ${items.length} item${items.length > 1 ? "s" : ""} to kitchen`,
        revertAdd
      );

      showToast({
        title: `Added ${items.length} item${items.length > 1 ? "s" : ""} to your kitchen`,
        description: items.map((i) => i.name).join(", "),
        variant: "success",
        action: {
          label: "Undo",
          onClick: revertAdd,
        },
      });
    },
    [showToast, pushUndoAction]
  );

  const addSingleInventoryItem = useCallback(
    (item: Omit<InventoryItem, "id" | "updatedAt" | "isSample">) => {
      const now = new Date().toISOString();
      const newId = `inv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      setState((prev) => {
        const existingSameName = prev.inventory.find(
          (i) => i.name.toLowerCase() === item.name.toLowerCase() && i.image
        );
        const newItem: InventoryItem = {
          ...item,
          id: newId,
          image: item.image || existingSameName?.image || resolveFoodImage(item.name),
          isSample: false,
          isLeftover: item.category === "Cooked Leftovers" || Boolean(item.isLeftover),
          updatedAt: now,
        };

        return {
          ...prev,
          inventory: [newItem, ...prev.inventory],
          activities: pushActivity(
            prev.activities,
            "added",
            `Added ${item.quantity} ${item.unit} ${item.name}`
          ),
        };
      });

      const revertSingle = () => {
        setState((curr) => ({
          ...curr,
          inventory: curr.inventory.filter((i) => i.id !== newId),
        }));
      };

      pushUndoAction(`Remove ${item.name}`, revertSingle);

      showToast({
        title: `Added ${item.name}`,
        variant: "success",
        action: {
          label: "Undo",
          onClick: revertSingle,
        },
      });
    },
    [pushUndoAction, showToast]
  );

  const updateInventoryItem = useCallback(
    (id: string, patch: Partial<InventoryItem>) => {
      setState((prev) => ({
        ...prev,
        inventory: prev.inventory.map((item) =>
          item.id === id
            ? {
              ...item,
              ...patch,
              isSample: false,
              updatedAt: new Date().toISOString(),
            }
            : item
        ),
      }));
    },
    []
  );

  const removeInventoryItem = useCallback(
    (id: string, wasted = false) => {
      setState((prev) => {
        const target = prev.inventory.find((i) => i.id === id);
        if (!target) return prev;

        pushUndoAction(`Restore ${target.name}`, () => {
          setState((curr) => ({
            ...curr,
            inventory: [target, ...curr.inventory],
          }));
        });

        const newEvents: KitchenBehaviorEvent[] = wasted
          ? [
            {
              id: `beh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              timestamp: new Date().toISOString(),
              type: "wasted",
              itemName: target.name,
              category: target.category,
              quantity: target.quantity,
              unit: target.unit,
              notes: "Explicitly discarded by user",
            },
          ]
          : [];

        const nextMemory = wasted
          ? aggregateKitchenMemory(newEvents, prev.kitchenMemory)
          : prev.kitchenMemory;

        return {
          ...prev,
          inventory: prev.inventory.filter((i) => i.id !== id),
          behaviorEvents: [...newEvents, ...prev.behaviorEvents].slice(0, 100),
          kitchenMemory: nextMemory,
          activities: pushActivity(
            prev.activities,
            "removed",
            `${wasted ? "Discarded expired" : "Removed"} ${target.name}`
          ),
          stats: {
            ...prev.stats,
            wastedCount: wasted
              ? prev.stats.wastedCount + 1
              : prev.stats.wastedCount,
          },
        };
      });

      showToast({
        title: wasted ? "Marked as discarded" : "Item removed from kitchen",
        variant: "info",
        action: {
          label: "Undo",
          onClick: undoLastAction,
        },
      });
    },
    [pushUndoAction, undoLastAction, showToast]
  );

  const consumeInventoryItem = useCallback(
    (idOrName: string, amount?: number): boolean => {
      let found = false;
      setState((prev) => {
        const byId = prev.inventory.find((i) => i.id === idOrName);
        const target = byId ?? findMatchingInventoryItem(prev.inventory, idOrName);
        if (!target) return prev;
        found = true;

        const deduct = amount ?? target.quantity;
        const remaining = Number((target.quantity - deduct).toFixed(2));
        const previousItem = { ...target };

        pushUndoAction(`Undo consuming ${target.name}`, () => {
          setState((curr) => ({
            ...curr,
            inventory: [
              previousItem,
              ...curr.inventory.filter((i) => i.id !== target.id),
            ],
          }));
        });

        const nextInventory =
          remaining > 0
            ? prev.inventory.map((i) =>
              i.id === target.id
                ? {
                  ...i,
                  quantity: remaining,
                  isSample: false,
                  updatedAt: new Date().toISOString(),
                }
                : i
            )
            : prev.inventory.filter((i) => i.id !== target.id);

        const prevFreq = prev.stats.frequentlyUsed[target.name] ?? 0;
        const behEvent: KitchenBehaviorEvent = {
          id: `beh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: new Date().toISOString(),
          type: "consumed",
          itemName: target.name,
          category: target.category,
          quantity: Math.min(deduct, target.quantity),
          unit: target.unit,
        };

        const nextMemory = aggregateKitchenMemory([behEvent], prev.kitchenMemory);

        return {
          ...prev,
          inventory: nextInventory,
          behaviorEvents: [behEvent, ...prev.behaviorEvents].slice(0, 100),
          kitchenMemory: nextMemory,
          activities: pushActivity(
            prev.activities,
            "used",
            `Used ${Math.min(deduct, target.quantity)} ${target.unit} ${target.name}`
          ),
          stats: {
            ...prev.stats,
            consumedCount: prev.stats.consumedCount + 1,
            frequentlyUsed: {
              ...prev.stats.frequentlyUsed,
              [target.name]: prevFreq + 1,
            },
          },
        };
      });

      return found;
    },
    [pushUndoAction]
  );

  const addShoppingItem = useCallback(
    (item: {
      name: string;
      quantity: number;
      unit: string;
      category: Category;
      addedFromRecipe?: string;
    }) => {
      const newItem: ShoppingItem = {
        ...item,
        id: `shop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        purchased: false,
        isSample: false,
      };

      setState((prev) => {
        const existingIdx = prev.shoppingList.findIndex(
          (s) => !s.purchased && s.name.toLowerCase() === item.name.trim().toLowerCase()
        );
        const nextList = [...prev.shoppingList];
        if (existingIdx >= 0) {
          nextList[existingIdx] = {
            ...nextList[existingIdx],
            quantity: nextList[existingIdx].quantity + item.quantity,
            unit: item.unit || nextList[existingIdx].unit,
          };
        } else {
          nextList.unshift(newItem);
        }

        return {
          ...prev,
          shoppingList: nextList,
          activities: pushActivity(
            prev.activities,
            "shopping",
            `Added ${item.name} to shopping list`
          ),
        };
      });

      showToast({
        title: `Added ${item.name} to list`,
        variant: "success",
      });
    },
    [showToast]
  );

  const toggleShoppingPurchased = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      shoppingList: prev.shoppingList.map((item) =>
        item.id === id ? { ...item, purchased: !item.purchased } : item
      ),
    }));
  }, []);

  const removeShoppingItem = useCallback(
    (id: string) => {
      let removedItem: ShoppingItem | undefined;
      setState((prev) => {
        const target = prev.shoppingList.find((item) => item.id === id);
        if (!target) return prev;
        removedItem = target;
        return {
          ...prev,
          shoppingList: prev.shoppingList.filter((item) => item.id !== id),
        };
      });

      if (removedItem) {
        const snapshot = removedItem;
        const revertRemove = () => {
          setState((curr) => ({
            ...curr,
            shoppingList: curr.shoppingList.some((s) => s.id === snapshot.id)
              ? curr.shoppingList
              : [snapshot, ...curr.shoppingList],
          }));
        };
        pushUndoAction(`Removed ${snapshot.name} from shopping list`, revertRemove);
        showToast({
          title: `Removed ${snapshot.name} from list`,
          variant: "info",
          action: {
            label: "Undo",
            onClick: revertRemove,
          },
        });
      }
    },
    [pushUndoAction, showToast]
  );

  const convertPurchasedToInventory = useCallback(() => {
    let count = 0;
    setState((prev) => {
      const purchased = prev.shoppingList.filter((s) => s.purchased);
      count = purchased.length;
      if (count === 0) return prev;

      const now = new Date().toISOString();
      const today = isoDateOffset(0);

      const newItems: InventoryItem[] = purchased.map((s) => ({
        id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: s.name,
        quantity: s.quantity,
        unit: s.unit,
        category: s.category,
        storage:
          s.category === "Dairy" ||
            s.category === "Vegetables" ||
            s.category === "Meat"
            ? "Refrigerator"
            : "Pantry",
        purchaseDate: today,
        expiryDate: isoDateOffset(7),
        isEstimatedExpiry: true,
        image: resolveFoodImage(s.name),
        isSample: false,
        isLeftover: s.category === "Cooked Leftovers",
        updatedAt: now,
      }));

      return {
        ...prev,
        inventory: [...newItems, ...prev.inventory],
        shoppingList: prev.shoppingList.filter((s) => !s.purchased),
        activities: pushActivity(
          prev.activities,
          "added",
          `Moved ${count} purchased item${count > 1 ? "s" : ""} to kitchen`
        ),
      };
    });

    if (count > 0) {
      showToast({
        title: `Moved ${count} item${count > 1 ? "s" : ""} to kitchen inventory`,
        variant: "success",
      });
    }
    return count;
  }, [showToast]);

  const toggleSaveRecipe = useCallback(
    (recipeId: string) => {
      setState((prev) => {
        const exists = prev.savedRecipeIds.includes(recipeId);
        return {
          ...prev,
          savedRecipeIds: exists
            ? prev.savedRecipeIds.filter((id) => id !== recipeId)
            : [...prev.savedRecipeIds, recipeId],
        };
      });
      showToast({ title: "Updated saved recipes", variant: "info" });
    },
    [showToast]
  );

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createDefaultState();
    setState(fresh);
    showToast({
      title: "Demo kitchen reset",
      description: "Restored realistic sample inventory, recipes, rescue plans and history.",
      variant: "info",
    });
  }, [showToast]);

  // ==========================================
  // RESCUE ENGINE & MEMORY ACTIONS
  // ==========================================

  const createRescuePlan = useCallback(
    (targetDays = 3, title = "3-Day Food Rescue Plan"): RescuePlan => {
      const plan = generateMultiDayRescuePlan(
        state.inventory,
        SAMPLE_RECIPES,
        targetDays,
        title
      );
      setState((prev) => ({
        ...prev,
        rescuePlans: [plan, ...prev.rescuePlans],
        activeRescuePlanId: plan.id,
        activities: pushActivity(
          prev.activities,
          "cooked",
          `Created ${plan.title} (${plan.meals.length} meals)`
        ),
      }));
      showToast({
        title: "Rescue Plan Activated",
        description: `Scheduled ${plan.meals.length} meals to rescue expiring ingredients`,
        variant: "success",
      });
      return plan;
    },
    [state.inventory, showToast]
  );

  const activateRescuePlan = useCallback(
    (planId: string) => {
      setState((prev) => {
        const exists = prev.rescuePlans.some((p) => p.id === planId);
        if (!exists) return prev;
        return {
          ...prev,
          activeRescuePlanId: planId,
          rescuePlans: prev.rescuePlans.map((p) =>
            p.id === planId ? { ...p, status: "active" as const } : p
          ),
        };
      });
      showToast({
        title: "Active plan updated",
        variant: "info",
      });
    },
    [showToast]
  );

  const recordBehaviorEvent = useCallback(
    (event: Omit<KitchenBehaviorEvent, "id" | "timestamp">) => {
      const fullEvent: KitchenBehaviorEvent = {
        ...event,
        id: `beh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
      };
      setState((prev) => {
        const nextEvents = [fullEvent, ...prev.behaviorEvents].slice(0, 100);
        const nextMemory = aggregateKitchenMemory([fullEvent], prev.kitchenMemory);
        return {
          ...prev,
          behaviorEvents: nextEvents,
          kitchenMemory: nextMemory,
        };
      });
    },
    []
  );

  const restoreZeroWasteStreak = useCallback(() => {
    setState((prev) => ({
      ...prev,
      kitchenMemory: {
        ...prev.kitchenMemory,
        zeroWasteStreakDays: 1,
        lastWasteDate: null,
        isDemoStreak: false,
      },
    }));
    showToast({
      title: "Zero-Waste Streak Started! 🌿",
      description: "Keep zero-waste for 24 hours to grow your streak.",
      variant: "success",
    });
  }, [showToast]);

  const useStreakFreeze = useCallback((): boolean => {
    let success = false;
    setState((prev) => {
      if ((prev.kitchenMemory.streakFreezesAvailable ?? 0) <= 0) return prev;
      success = true;
      return {
        ...prev,
        kitchenMemory: {
          ...prev.kitchenMemory,
          streakFreezesAvailable: (prev.kitchenMemory.streakFreezesAvailable ?? 1) - 1,
          lastFreezeUsedDate: new Date().toISOString(),
        },
      };
    });
    if (success) {
      showToast({
        title: "Streak Freeze Activated 🛡️",
        description: "Your waste-free streak is protected for this week.",
        variant: "info",
      });
    } else {
      showToast({
        title: "No Streak Freezes Remaining",
        description: "You receive 1 free streak freeze every week.",
        variant: "info",
      });
    }
    return success;
  }, [showToast]);

  const completeRescueMeal = useCallback(
    (
      mealId: string,
      customDeductions?: Array<{ inventoryItemId: string; quantityDeducted: number }>
    ): { success: boolean; message: string } => {
      let result = { success: false, message: "" };

      setState((prev) => {
        const plan = prev.rescuePlans.find(
          (p) => p.id === prev.activeRescuePlanId
        );
        if (!plan) {
          result = { success: false, message: "No active rescue plan found." };
          return prev;
        }

        const mealIndex = plan.meals.findIndex((m) => m.id === mealId);
        if (mealIndex === -1) {
          result = {
            success: false,
            message: "Rescue meal not found in active plan.",
          };
          return prev;
        }

        const meal = plan.meals[mealIndex];

        // Safeguard against duplicate meal consumption
        if (meal.status === "completed") {
          result = {
            success: false,
            message: `Meal "${meal.recipeTitle}" was already marked completed. No duplicate deductions made.`,
          };
          return prev;
        }

        const previousInventorySnapshot = [...prev.inventory];
        const previousMealSnapshot = { ...meal };
        const previousProgress = plan.progress;

        let nextInventory = [...prev.inventory];
        const consumptionRecords: Array<{
          inventoryItemId: string;
          name: string;
          quantityDeducted: number;
          unit: string;
          timestamp: string;
        }> = [];
        const newBehaviorEvents: KitchenBehaviorEvent[] = [];
        const nowIso = new Date().toISOString();

        // Calculate deductions
        const deductionMap = new Map<string, number>();
        if (customDeductions && customDeductions.length > 0) {
          for (const d of customDeductions) {
            if (d.quantityDeducted > 0) {
              deductionMap.set(d.inventoryItemId, d.quantityDeducted);
            }
          }
        } else {
          for (const target of meal.rescuedIngredients) {
            if (target.consumptionStatus !== "skipped") {
              deductionMap.set(target.inventoryItemId, target.plannedQuantity);
            }
          }
        }

        const updatedTargets = meal.rescuedIngredients.map((target) => {
          const requestedQty = deductionMap.get(target.inventoryItemId);
          if (!requestedQty || requestedQty <= 0) {
            return target;
          }

          const invItem = nextInventory.find((i) => i.id === target.inventoryItemId);
          if (!invItem) {
            return target;
          }

          const actualDeduct = Math.min(invItem.quantity, requestedQty);
          const remaining = Number((invItem.quantity - actualDeduct).toFixed(2));

          if (remaining > 0) {
            nextInventory = nextInventory.map((i) =>
              i.id === invItem.id
                ? { ...i, quantity: remaining, updatedAt: nowIso }
                : i
            );
          } else {
            nextInventory = nextInventory.filter((i) => i.id !== invItem.id);
          }

          consumptionRecords.push({
            inventoryItemId: invItem.id,
            name: invItem.name,
            quantityDeducted: actualDeduct,
            unit: invItem.unit,
            timestamp: nowIso,
          });

          newBehaviorEvents.push({
            id: `beh-cons-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: nowIso,
            type: "consumed",
            itemName: invItem.name,
            category: invItem.category,
            quantity: actualDeduct,
            unit: invItem.unit,
            recipeId: meal.recipeId,
            recipeTitle: meal.recipeTitle,
          });

          return {
            ...target,
            actualConsumedQuantity: actualDeduct,
            consumptionStatus:
              actualDeduct >= target.plannedQuantity
                ? ("consumed" as const)
                : ("partial" as const),
          };
        });

        newBehaviorEvents.push({
          id: `beh-cook-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: nowIso,
          type: "cooked",
          itemName: meal.recipeTitle,
          quantity: 1,
          unit: "meal",
          recipeId: meal.recipeId,
          recipeTitle: meal.recipeTitle,
        });

        const updatedMeal: RescuePlanMeal = {
          ...meal,
          status: "completed",
          completedAt: nowIso,
          rescuedIngredients: updatedTargets,
          consumptionRecords,
        };

        const updatedMeals = [...plan.meals];
        updatedMeals[mealIndex] = updatedMeal;

        const completedCount = updatedMeals.filter(
          (m) => m.status === "completed"
        ).length;
        const newProgress = Math.round(
          (completedCount / updatedMeals.length) * 100
        );

        const updatedPlan: RescuePlan = {
          ...plan,
          meals: updatedMeals,
          progress: newProgress,
          status: newProgress === 100 ? "completed" : "active",
        };

        const nextRescuePlans = prev.rescuePlans.map((p) =>
          p.id === plan.id ? updatedPlan : p
        );

        const nextMemory = aggregateKitchenMemory(
          newBehaviorEvents,
          prev.kitchenMemory
        );

        result = {
          success: true,
          message: `Completed "${meal.recipeTitle}". Rescued ${consumptionRecords.length} ingredient(s).`,
        };

        // Push Undo Action
        pushUndoAction(`Undo completion of "${meal.recipeTitle}"`, () => {
          setState((curr) => {
            const currentPlan = curr.rescuePlans.find((p) => p.id === plan.id);
            if (!currentPlan) return curr;
            const revertedMeals = currentPlan.meals.map((m) =>
              m.id === meal.id ? previousMealSnapshot : m
            );
            return {
              ...curr,
              inventory: previousInventorySnapshot,
              rescuePlans: curr.rescuePlans.map((p) =>
                p.id === plan.id
                  ? {
                    ...currentPlan,
                    meals: revertedMeals,
                    progress: previousProgress,
                    status: "active",
                  }
                  : p
              ),
            };
          });
        });

        return {
          ...prev,
          inventory: nextInventory,
          rescuePlans: nextRescuePlans,
          behaviorEvents: [...newBehaviorEvents, ...prev.behaviorEvents].slice(
            0,
            100
          ),
          kitchenMemory: nextMemory,
          activities: pushActivity(
            prev.activities,
            "cooked",
            `Rescued ingredients and cooked ${meal.recipeTitle}`
          ),
        };
      });

      if (result.success) {
        showToast({
          title: "Meal Cooked & Logged!",
          description: result.message,
          variant: "success",
          action: {
            label: "Undo",
            onClick: undoLastAction,
          },
        });
      }

      return result;
    },
    [pushUndoAction, undoLastAction, showToast]
  );

  const activeRescuePlan =
    state.rescuePlans.find((p) => p.id === state.activeRescuePlanId) ??
    state.rescuePlans[0] ??
    null;

  return (
    <KitchenContext.Provider
      value={{
        hydrated,
        inventory: state.inventory,
        recipes: SAMPLE_RECIPES,
        shoppingList: state.shoppingList,
        activities: state.activities,
        savedRecipeIds: state.savedRecipeIds,
        settings: state.settings,
        stats: state.stats,
        rescuePlans: state.rescuePlans,
        activeRescuePlan,
        behaviorEvents: state.behaviorEvents,
        kitchenMemory: state.kitchenMemory,
        isVoiceModalOpen,
        setIsVoiceModalOpen,
        voiceInitialTranscript,
        openVoiceWithPrompt,
        isCopilotOpen,
        setIsCopilotOpen,
        copilotInitialPrompt,
        openCopilotWithPrompt,
        addInventoryItems,
        addSingleInventoryItem,
        updateInventoryItem,
        removeInventoryItem,
        consumeInventoryItem,
        addShoppingItem,
        toggleShoppingPurchased,
        removeShoppingItem,
        convertPurchasedToInventory,
        toggleSaveRecipe,
        updateSettings,
        resetDemoData,
        showToast,
        createRescuePlan,
        activateRescuePlan,
        completeRescueMeal,
        recordBehaviorEvent,
        restoreZeroWasteStreak,
        useStreakFreeze,
        canUndo: undoStack.length > 0,
        lastUndoDescription: undoStack[0]?.description ?? null,
        undoLastAction,
        backendStatus,
        checkBackendConnection,
      }}
    >
      {children}

      {/* Global Toast Stack with Undo Action Pill */}
      <div
        aria-live="polite"
        className="fixed bottom-20 right-4 z-50 flex flex-col gap-2.5 md:bottom-6 md:right-6 max-w-sm w-full pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 40, scale: 0.8, rotateX: 20 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              exit={{ opacity: 0, scale: 0.75, y: -16, filter: "blur(6px)" }}
              transition={{ type: "spring", stiffness: 440, damping: 26 }}
              className="pointer-events-auto relative overflow-hidden rounded-2xl border border-white/20 bg-[#18181B]/95 p-3.5 backdrop-blur-2xl text-white shadow-[0_20px_50px_rgba(0,0,0,0.4)]"
            >
              {/* Ambient Glow */}
              <div
                className={`absolute -top-6 -left-6 h-16 w-16 rounded-full blur-xl pointer-events-none ${toast.variant === "success"
                    ? "bg-[#397A52]/40"
                    : toast.variant === "error"
                      ? "bg-[#D66B5D]/40"
                      : "bg-[#E41D2D]/40"
                  }`}
              />

              <div className="relative flex items-center gap-3">
                <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 border border-white/15">
                  {toast.variant === "success" ? (
                    <>
                      <span className="absolute inset-0 rounded-xl bg-[#397A52]/30 animate-ping" />
                      <CheckCircle2 className="h-4 w-4 text-[#86EFAC] relative" />
                    </>
                  ) : toast.variant === "error" ? (
                    <>
                      <span className="absolute inset-0 rounded-xl bg-[#DC2626]/30 animate-ping" />
                      <AlertCircle className="h-4 w-4 text-[#FCA5A5] relative" />
                    </>
                  ) : (
                    <>
                      <span className="absolute inset-0 rounded-xl bg-[#E41D2D]/30 animate-ping" />
                      <Info className="h-4 w-4 text-[#FCA5A5] relative" />
                    </>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold tracking-tight text-white leading-tight">
                    {toast.title}
                  </p>
                  {toast.description && (
                    <p className="text-[11px] text-white/70 mt-0.5 truncate font-medium">
                      {toast.description}
                    </p>
                  )}
                </div>

                {toast.action && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toast.action?.onClick();
                      setToasts((prev) => prev.filter((t) => t.id !== toast.id));
                    }}
                    className="shrink-0 flex items-center gap-1 rounded-lg bg-white/20 hover:bg-white/30 px-2.5 py-1 text-xs font-bold text-white transition-colors cursor-pointer"
                  >
                    <Undo2 className="h-3 w-3" />
                    {toast.action.label}
                  </button>
                )}

                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() =>
                    setToasts((prev) => prev.filter((t) => t.id !== toast.id))
                  }
                  className="rounded-lg p-1 text-white/50 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Progress countdown */}
              <motion.div
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 4.5, ease: "linear" }}
                style={{ originX: 0 }}
                className={`absolute bottom-0 left-0 right-0 h-0.5 ${toast.variant === "success"
                    ? "bg-[#86EFAC]"
                    : toast.variant === "error"
                      ? "bg-[#FCA5A5]"
                      : "bg-[#E41D2D]"
                  }`}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </KitchenContext.Provider>
  );
}

export function useKitchen() {
  const ctx = useContext(KitchenContext);
  if (!ctx) {
    throw new Error("useKitchen must be used within a KitchenProvider");
  }
  return ctx;
}
