import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 4000);
const DATA_DIR = path.join(__dirname, "data");
const DB_PATH = path.join(DATA_DIR, "kitchen-db.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function getIsoOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function createDemoSeed() {
  const now = new Date().toISOString();
  return {
    version: 1,
    user: {
      id: "user-aarav-demo",
      name: "Aarav Sharma",
      email: "aarav.sharma@bitekeep.io",
      householdName: "Home Kitchen",
      householdSize: 2,
      role: "Kitchen Admin",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
      createdAt: now,
    },
    settings: {
      userName: "Aarav",
      householdName: "Home Kitchen",
      householdSize: 2,
      dietaryPreference: "Vegetarian",
      defaultStorage: "Refrigerator",
      expiryReminderDays: 3,
      voiceAutoListen: false,
      ttsEnabled: true,
      preferredUnits: "Metric",
      language: "English",
      kiranaPhoneNumber: "919876543210",
      defaultMessageFormat: "store_hinglish",
    },
    inventory: [
      {
        id: "demo-spinach",
        name: "Spinach",
        quantity: 1,
        unit: "bunch",
        category: "Vegetables",
        storage: "Refrigerator",
        purchaseDate: getIsoOffset(-2),
        expiryDate: getIsoOffset(2),
        isEstimatedExpiry: true,
        image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=800&q=80",
        isSample: false,
        updatedAt: now,
      },
      {
        id: "demo-bananas",
        name: "Bananas",
        quantity: 4,
        unit: "pcs",
        category: "Fruits",
        storage: "Pantry",
        purchaseDate: getIsoOffset(-2),
        expiryDate: getIsoOffset(2),
        isEstimatedExpiry: true,
        image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=800&q=80",
        isSample: false,
        updatedAt: now,
      },
      {
        id: "demo-tomatoes",
        name: "Tomatoes",
        quantity: 5,
        unit: "pcs",
        category: "Vegetables",
        storage: "Refrigerator",
        purchaseDate: getIsoOffset(-1),
        expiryDate: getIsoOffset(4),
        isEstimatedExpiry: true,
        image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80",
        isSample: false,
        updatedAt: now,
      },
      {
        id: "demo-paneer",
        name: "Paneer",
        quantity: 200,
        unit: "grams",
        category: "Dairy",
        storage: "Refrigerator",
        purchaseDate: getIsoOffset(-1),
        expiryDate: getIsoOffset(3),
        isEstimatedExpiry: true,
        image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80",
        isSample: false,
        updatedAt: now,
      },
      {
        id: "demo-milk",
        name: "Farm Fresh Milk",
        quantity: 1,
        unit: "litre",
        category: "Dairy",
        storage: "Refrigerator",
        purchaseDate: getIsoOffset(0),
        expiryDate: getIsoOffset(4),
        isEstimatedExpiry: true,
        image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80",
        isSample: false,
        updatedAt: now,
      },
      {
        id: "demo-eggs",
        name: "Brown Eggs",
        quantity: 6,
        unit: "pcs",
        category: "Dairy",
        storage: "Refrigerator",
        purchaseDate: getIsoOffset(-3),
        expiryDate: getIsoOffset(8),
        isEstimatedExpiry: true,
        image: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=800&q=80",
        isSample: false,
        updatedAt: now,
      },
      {
        id: "demo-onions",
        name: "Red Onions",
        quantity: 5,
        unit: "pcs",
        category: "Vegetables",
        storage: "Pantry",
        purchaseDate: getIsoOffset(-5),
        expiryDate: getIsoOffset(20),
        isEstimatedExpiry: true,
        image: "https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=800&q=80",
        isSample: false,
        updatedAt: now,
      },
      {
        id: "demo-rice",
        name: "Basmati Rice",
        quantity: 2,
        unit: "kg",
        category: "Grains",
        storage: "Pantry",
        purchaseDate: getIsoOffset(-10),
        expiryDate: getIsoOffset(90),
        isEstimatedExpiry: true,
        image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80",
        isSample: false,
        updatedAt: now,
      },
      {
        id: "demo-leftover-rice",
        name: "Cooked Basmati Rice",
        quantity: 1,
        unit: "bowl",
        category: "Cooked Leftovers",
        storage: "Refrigerator",
        purchaseDate: getIsoOffset(-1),
        expiryDate: getIsoOffset(1),
        isEstimatedExpiry: true,
        isLeftover: true,
        image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80",
        isSample: false,
        updatedAt: now,
      },
    ],
    shoppingList: [
      {
        id: "shop-oil",
        name: "Cold-Pressed Cooking Oil",
        quantity: 1,
        unit: "bottle",
        category: "Pantry",
        purchased: false,
        isSample: false,
      },
      {
        id: "shop-atta",
        name: "Chakki Fresh Atta",
        quantity: 5,
        unit: "kg",
        category: "Pantry",
        purchased: false,
        isSample: false,
      },
      {
        id: "shop-tea",
        name: "Assam Tea Leaves",
        quantity: 250,
        unit: "grams",
        category: "Pantry",
        purchased: false,
        isSample: false,
      },
    ],
    activities: [
      {
        id: "act-init-1",
        type: "added",
        message: "Seeded demo pantry for Aarav Sharma",
        timestamp: now,
        isSample: true,
      },
      {
        id: "act-init-2",
        type: "cooked",
        message: "Cooked Spinach Paneer Curry (saved ₹180)",
        timestamp: now,
        isSample: true,
      },
    ],
    stats: {
      consumedCount: 15,
      wastedCount: 0,
      frequentlyUsed: {
        Paneer: 5,
        Spinach: 4,
        Tomatoes: 8,
        Milk: 6,
      },
    },
    kitchenMemory: {
      totalCookedMealsCount: 15,
      monthlyEstimatedSavingsINR: 1450,
      frequentlyUsedIngredients: ["Paneer", "Spinach", "Tomatoes", "Milk"],
      averageCookTimeMinutes: 20,
      lastCookedDate: getIsoOffset(0),
    },
    lastSyncedAt: now,
  };
}

function readDb() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const seed = createDemoSeed();
      writeDb(seed);
      return seed;
    }
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    if (!raw.trim()) {
      const seed = createDemoSeed();
      writeDb(seed);
      return seed;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error("Failed to read kitchen-db.json:", err);
    return null;
  }
}

function writeDb(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error("Failed to write kitchen-db.json:", err);
    return false;
  }
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  });
  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    });
    res.end();
    return;
  }

  const url = new URL(req.url || "/", `http://localhost:${PORT}`);

  // Health check endpoint
  if (req.method === "GET" && url.pathname === "/api/health") {
    const db = readDb();
    sendJson(res, 200, {
      ok: true,
      service: "bitekeep-backend",
      port: PORT,
      user: db?.user?.name || "Aarav Sharma",
      itemsTracked: db?.inventory?.length || 0,
      shoppingItems: db?.shoppingList?.length || 0,
      dbPath: DB_PATH,
      timestamp: new Date().toISOString(),
    });
    return;
  }

  // Demo user profile endpoint
  if (req.method === "GET" && url.pathname === "/api/user") {
    const db = readDb();
    sendJson(res, 200, {
      ok: true,
      user: db?.user,
      household: db?.settings?.householdName,
      stats: db?.stats,
    });
    return;
  }

  // Get current kitchen state
  if (req.method === "GET" && url.pathname === "/api/state") {
    const db = readDb();
    sendJson(res, 200, { ok: true, data: db });
    return;
  }

  // Persist updated kitchen state
  if (req.method === "POST" && url.pathname === "/api/state") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
      if (body.length > 5_000_000) {
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        const parsed = JSON.parse(body || "{}");
        const existing = readDb() || {};
        const saved = writeDb({
          ...existing,
          ...parsed,
          user: existing.user || parsed.user,
          lastSyncedAt: new Date().toISOString(),
        });
        sendJson(res, saved ? 200 : 500, { ok: saved });
      } catch (err) {
        sendJson(res, 400, { ok: false, error: "Invalid JSON payload" });
      }
    });
    return;
  }

  // Reset to clean demo state
  if (req.method === "POST" && url.pathname === "/api/reset") {
    const freshSeed = createDemoSeed();
    const saved = writeDb(freshSeed);
    sendJson(res, 200, { ok: saved, message: "Database reset to demo state", data: freshSeed });
    return;
  }

  sendJson(res, 404, { ok: false, error: "Not found" });
});

server.listen(PORT, () => {
  // Ensure DB file exists on boot
  readDb();
  console.log(`\n========================================================`);
  console.log(`🚀 BITEKEEP BACKEND SERVER RUNNING AT http://localhost:${PORT}`);
  console.log(`👤 Demo User: Aarav Sharma (Home Kitchen)`);
  console.log(`💾 Persisting data to: ${DB_PATH}`);
  console.log(`🔗 Endpoints:`);
  console.log(`   GET  http://localhost:${PORT}/api/health`);
  console.log(`   GET  http://localhost:${PORT}/api/user`);
  console.log(`   GET  http://localhost:${PORT}/api/state`);
  console.log(`   POST http://localhost:${PORT}/api/state`);
  console.log(`========================================================\n`);
});
