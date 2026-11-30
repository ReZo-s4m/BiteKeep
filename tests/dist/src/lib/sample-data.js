"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_SETTINGS = exports.SAMPLE_RECIPES = exports.FOOD_IMAGES = void 0;
exports.isoDateOffset = isoDateOffset;
exports.resolveFoodImage = resolveFoodImage;
exports.getInitialInventory = getInitialInventory;
exports.getInitialShoppingList = getInitialShoppingList;
exports.getInitialActivity = getInitialActivity;
exports.getInitialKitchenMemory = getInitialKitchenMemory;
exports.getInitialBehaviorEvents = getInitialBehaviorEvents;
exports.getInitialRescuePlan = getInitialRescuePlan;
// Deterministic base date ensures Next.js SSR / static prerender is completely stable
const BASE_TIMESTAMP = 1795953600000; // 2026-11-29T12:00:00.000Z
const BASE_ISO_STRING = "2026-11-29T12:00:00.000Z";
function isoDateOffset(daysFromToday) {
    const d = new Date(BASE_TIMESTAMP);
    d.setDate(d.getDate() + daysFromToday);
    return d.toISOString().slice(0, 10);
}
exports.FOOD_IMAGES = {
    spinach: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=800&q=80",
    tomatoes: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80",
    milk: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80",
    paneer: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80",
    eggs: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=800&q=80",
    bananas: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=800&q=80",
    rice: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80",
    onions: "https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=800&q=80",
    default: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80",
};
function resolveFoodImage(name) {
    const lower = name.toLowerCase();
    for (const [key, url] of Object.entries(exports.FOOD_IMAGES)) {
        if (key !== "default" && lower.includes(key.replace(/s$/, ""))) {
            return url;
        }
    }
    return exports.FOOD_IMAGES.default;
}
function getInitialInventory() {
    const today = isoDateOffset(0);
    const now = BASE_ISO_STRING;
    return [
        {
            id: "sample-spinach",
            name: "Spinach",
            quantity: 1,
            unit: "bunch",
            category: "Vegetables",
            storage: "Refrigerator",
            purchaseDate: isoDateOffset(-3),
            expiryDate: isoDateOffset(2),
            isEstimatedExpiry: true,
            image: exports.FOOD_IMAGES.spinach,
            isSample: true,
            updatedAt: now,
        },
        {
            id: "sample-bananas",
            name: "Bananas",
            quantity: 3,
            unit: "pcs",
            category: "Fruits",
            storage: "Pantry",
            purchaseDate: isoDateOffset(-2),
            expiryDate: isoDateOffset(2),
            isEstimatedExpiry: true,
            image: exports.FOOD_IMAGES.bananas,
            isSample: true,
            updatedAt: now,
        },
        {
            id: "sample-tomatoes",
            name: "Tomatoes",
            quantity: 4,
            unit: "pcs",
            category: "Vegetables",
            storage: "Refrigerator",
            purchaseDate: isoDateOffset(-2),
            expiryDate: isoDateOffset(3),
            isEstimatedExpiry: true,
            image: exports.FOOD_IMAGES.tomatoes,
            isSample: true,
            updatedAt: now,
        },
        {
            id: "sample-paneer",
            name: "Paneer",
            quantity: 200,
            unit: "grams",
            category: "Dairy",
            storage: "Refrigerator",
            purchaseDate: isoDateOffset(-1),
            expiryDate: isoDateOffset(4),
            isEstimatedExpiry: false,
            image: exports.FOOD_IMAGES.paneer,
            isSample: true,
            updatedAt: now,
        },
        {
            id: "sample-milk",
            name: "Milk",
            quantity: 1,
            unit: "litre",
            category: "Dairy",
            storage: "Refrigerator",
            purchaseDate: today,
            expiryDate: isoDateOffset(5),
            isEstimatedExpiry: false,
            image: exports.FOOD_IMAGES.milk,
            isSample: true,
            updatedAt: now,
        },
        {
            id: "sample-eggs",
            name: "Eggs",
            quantity: 6,
            unit: "pcs",
            category: "Dairy",
            storage: "Refrigerator",
            purchaseDate: isoDateOffset(-2),
            expiryDate: isoDateOffset(8),
            isEstimatedExpiry: true,
            image: exports.FOOD_IMAGES.eggs,
            isSample: true,
            updatedAt: now,
        },
        {
            id: "sample-onions",
            name: "Onions",
            quantity: 5,
            unit: "pcs",
            category: "Vegetables",
            storage: "Pantry",
            purchaseDate: isoDateOffset(-5),
            expiryDate: isoDateOffset(20),
            isEstimatedExpiry: true,
            image: exports.FOOD_IMAGES.onions,
            isSample: true,
            updatedAt: now,
        },
        {
            id: "sample-rice",
            name: "Rice",
            quantity: 2,
            unit: "kg",
            category: "Grains",
            storage: "Pantry",
            purchaseDate: isoDateOffset(-10),
            expiryDate: isoDateOffset(90),
            isEstimatedExpiry: true,
            image: exports.FOOD_IMAGES.rice,
            isSample: true,
            updatedAt: now,
        },
        {
            id: "sample-cooked-rice",
            name: "Cooked Basmati Rice",
            quantity: 1,
            unit: "bowl",
            category: "Cooked Leftovers",
            storage: "Refrigerator",
            purchaseDate: isoDateOffset(-1),
            expiryDate: isoDateOffset(1),
            isEstimatedExpiry: true,
            isLeftover: true,
            image: exports.FOOD_IMAGES.rice,
            isSample: true,
            updatedAt: now,
        },
    ];
}
exports.SAMPLE_RECIPES = [
    {
        id: "spinach-paneer-curry",
        title: "Spinach Paneer Curry",
        description: "Velvety blanched spinach simmered with aromatic onions, ripe tomatoes, and tender cubes of fresh paneer.",
        image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1200&q=80",
        cookingTimeMinutes: 25,
        difficulty: "Medium",
        servings: 2,
        mealCategory: "Dinner",
        isVegetarian: true,
        tags: ["High Protein", "Weeknight", "Zero Waste"],
        ingredients: [
            { name: "Spinach", quantity: 1, unit: "bunch" },
            { name: "Paneer", quantity: 200, unit: "grams" },
            { name: "Tomatoes", quantity: 2, unit: "pcs" },
            { name: "Onions", quantity: 1, unit: "pcs" },
            { name: "Garlic", quantity: 3, unit: "cloves", optional: true },
        ],
        steps: [
            {
                stepNumber: 1,
                instruction: "Wash the spinach thoroughly, blanch in boiling water for 2 minutes, then transfer to ice water and blend into a smooth emerald puree.",
                durationMinutes: 4,
            },
            {
                stepNumber: 2,
                instruction: "Finely dice the onion and tomatoes. Cube the paneer into bite-sized pieces and lightly pan-sear until golden on the edges.",
                durationMinutes: 5,
            },
            {
                stepNumber: 3,
                instruction: "Sauté onions in a warm skillet until translucent, add tomatoes and cook down for 6 minutes until soft and fragrant.",
                durationMinutes: 6,
            },
            {
                stepNumber: 4,
                instruction: "Pour in the spinach puree, season with salt and warm spices, and simmer gently for 5 minutes.",
                durationMinutes: 5,
            },
            {
                stepNumber: 5,
                instruction: "Fold in the seared paneer cubes, simmer for 2 more minutes, and serve hot with steamed rice or flatbread.",
                durationMinutes: 3,
            },
        ],
    },
    {
        id: "tomato-egg-rice",
        title: "Tomato Egg Rice",
        description: "Silky scrambled eggs folded into tangy blistered tomatoes over warm steamed rice — comfort in 15 minutes.",
        image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1200&q=80",
        cookingTimeMinutes: 15,
        difficulty: "Easy",
        servings: 2,
        mealCategory: "Lunch",
        isVegetarian: false,
        tags: ["Quick", "15-Min", "Comfort"],
        ingredients: [
            { name: "Tomatoes", quantity: 3, unit: "pcs" },
            { name: "Eggs", quantity: 4, unit: "pcs" },
            { name: "Rice", quantity: 0.3, unit: "kg" },
            { name: "Onions", quantity: 1, unit: "pcs" },
        ],
        steps: [
            {
                stepNumber: 1,
                instruction: "Rinse and cook the rice until fluffy, or warm leftover cooked rice in a bowl.",
                durationMinutes: 5,
            },
            {
                stepNumber: 2,
                instruction: "Whisk the eggs with a pinch of salt. Soft-scramble them in a hot pan for 90 seconds and set aside.",
                durationMinutes: 2,
            },
            {
                stepNumber: 3,
                instruction: "Sauté sliced onions and chopped tomatoes in the same pan until juicy and saucy.",
                durationMinutes: 5,
            },
            {
                stepNumber: 4,
                instruction: "Return the eggs to the tomato sauce, toss gently, and spoon generously over warm rice.",
                durationMinutes: 2,
            },
        ],
    },
    {
        id: "banana-pancakes",
        title: "Caramelized Banana Pancakes",
        description: "Naturally sweet, fluffy golden pancakes made with ripe bananas, milk, and eggs — ideal for using up spotty bananas.",
        image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=1200&q=80",
        cookingTimeMinutes: 15,
        difficulty: "Easy",
        servings: 2,
        mealCategory: "Breakfast",
        isVegetarian: false,
        tags: ["Breakfast", "Quick", "Sweet"],
        ingredients: [
            { name: "Bananas", quantity: 2, unit: "pcs" },
            { name: "Eggs", quantity: 2, unit: "pcs" },
            { name: "Milk", quantity: 0.2, unit: "litre" },
            { name: "Flour", quantity: 150, unit: "grams", optional: true },
        ],
        steps: [
            {
                stepNumber: 1,
                instruction: "Mash the ripe bananas in a mixing bowl until smooth, then whisk in the eggs and milk.",
                durationMinutes: 3,
            },
            {
                stepNumber: 2,
                instruction: "Fold in flour (if using) until just combined into a pourable batter.",
                durationMinutes: 2,
            },
            {
                stepNumber: 3,
                instruction: "Ladle onto a lightly buttered griddle over medium heat. Flip when bubbles form and cook until golden.",
                durationMinutes: 8,
            },
        ],
    },
    {
        id: "vegetable-pulao",
        title: "Fragrant Vegetable Pulao",
        description: "One-pot aromatic rice cooked with caramelized onions, tomatoes, and fresh spinach leaves.",
        image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1200&q=80",
        cookingTimeMinutes: 30,
        difficulty: "Medium",
        servings: 3,
        mealCategory: "Dinner",
        isVegetarian: true,
        tags: ["One-Pot", "Vegetarian"],
        ingredients: [
            { name: "Rice", quantity: 0.4, unit: "kg" },
            { name: "Onions", quantity: 2, unit: "pcs" },
            { name: "Tomatoes", quantity: 2, unit: "pcs" },
            { name: "Spinach", quantity: 0.5, unit: "bunch" },
        ],
        steps: [
            {
                stepNumber: 1,
                instruction: "Soak rice for 10 minutes while slicing onions, tomatoes, and roughly chopping spinach.",
                durationMinutes: 5,
            },
            {
                stepNumber: 2,
                instruction: "Sauté onions in a heavy pot until deeply golden, then add tomatoes and cook until soft.",
                durationMinutes: 7,
            },
            {
                stepNumber: 3,
                instruction: "Stir in chopped spinach and drained rice, add double the volume of water, cover, and simmer on low for 12 minutes.",
                durationMinutes: 12,
            },
        ],
    },
    {
        id: "tomato-omelette",
        title: "Savory Tomato & Spinach Omelette",
        description: "Folded café-style omelette stuffed with blistered tomatoes, wilted spinach, and diced onion.",
        image: "https://images.unsplash.com/photo-1510693206972-df098062cb71?auto=format&fit=crop&w=1200&q=80",
        cookingTimeMinutes: 10,
        difficulty: "Easy",
        servings: 1,
        mealCategory: "Breakfast",
        isVegetarian: false,
        tags: ["10-Min", "High Protein", "Quick"],
        ingredients: [
            { name: "Eggs", quantity: 3, unit: "pcs" },
            { name: "Tomatoes", quantity: 1, unit: "pcs" },
            { name: "Spinach", quantity: 0.25, unit: "bunch" },
            { name: "Onions", quantity: 0.5, unit: "pcs" },
        ],
        steps: [
            {
                stepNumber: 1,
                instruction: "Dice tomatoes and onions; sauté in a non-stick skillet for 2 minutes, then toss in spinach until wilted.",
                durationMinutes: 3,
            },
            {
                stepNumber: 2,
                instruction: "Pour whisked eggs over the vegetables, gently pull edges toward the center, and fold when just set.",
                durationMinutes: 4,
            },
        ],
    },
];
function getInitialShoppingList() {
    return [
        {
            id: "shop-milk",
            name: "Milk",
            quantity: 1,
            unit: "litre",
            category: "Dairy",
            purchased: false,
            isSample: true,
        },
        {
            id: "shop-oil",
            name: "Cooking oil",
            quantity: 1,
            unit: "bottle",
            category: "Pantry",
            purchased: false,
            isSample: true,
        },
        {
            id: "shop-bread",
            name: "Bread",
            quantity: 1,
            unit: "loaf",
            category: "Grains",
            purchased: false,
            isSample: true,
        },
        {
            id: "shop-onions",
            name: "Onions",
            quantity: 4,
            unit: "pcs",
            category: "Vegetables",
            purchased: false,
            isSample: true,
        },
    ];
}
function getInitialActivity() {
    const now = BASE_TIMESTAMP;
    return [
        {
            id: "act-1",
            type: "added",
            message: "Added 1 litre Milk",
            timestamp: new Date(now - 1000 * 60 * 35).toISOString(),
            isSample: true,
        },
        {
            id: "act-2",
            type: "used",
            message: "Used 2 Eggs for breakfast",
            timestamp: new Date(now - 1000 * 60 * 140).toISOString(),
            isSample: true,
        },
        {
            id: "act-3",
            type: "added",
            message: "Added 4 Tomatoes & 1 bunch Spinach",
            timestamp: new Date(now - 1000 * 60 * 60 * 18).toISOString(),
            isSample: true,
        },
    ];
}
exports.DEFAULT_SETTINGS = {
    userName: "Aarav",
    householdName: "Home Kitchen",
    householdSize: 2,
    dietaryPreference: "Any",
    defaultStorage: "Refrigerator",
    expiryReminderDays: 3,
    voiceAutoListen: false,
    ttsEnabled: true,
    preferredUnits: "Metric",
    language: "English",
    kiranaPhoneNumber: "919876543210",
    defaultMessageFormat: "store_hinglish",
    notifications: {
        expiryReminders: true,
        inventoryUpdates: true,
        recipeSuggestions: true,
        shoppingReminders: true,
    },
};
function getInitialKitchenMemory() {
    return {
        frequentlyUsed: {
            Eggs: 12,
            Tomatoes: 8,
            Milk: 6,
            Spinach: 5,
            Paneer: 4,
            Rice: 7,
        },
        mostWastedItems: [
            { name: "Coriander", count: 2, totalQuantity: 2, unit: "bunch" },
            { name: "Green Chillies", count: 1, totalQuantity: 100, unit: "grams" },
        ],
        averageCookTimeMinutes: 18,
        totalCookedMealsCount: 14,
        monthlyEstimatedSavingsINR: 1450,
        zeroWasteStreakDays: 5,
        streakFreezesAvailable: 1,
        lastWasteDate: null,
        lastFreezeUsedDate: null,
        isDemoStreak: true,
    };
}
function getInitialBehaviorEvents() {
    const now = BASE_TIMESTAMP;
    return [
        {
            id: "beh-1",
            timestamp: new Date(now - 1000 * 60 * 60 * 4).toISOString(),
            type: "cooked",
            itemName: "Eggs",
            category: "Dairy",
            quantity: 2,
            unit: "pcs",
            recipeId: "quick-omelette",
            recipeTitle: "Savory Tomato & Spinach Omelette",
        },
        {
            id: "beh-2",
            timestamp: new Date(now - 1000 * 60 * 60 * 4).toISOString(),
            type: "consumed",
            itemName: "Tomatoes",
            category: "Vegetables",
            quantity: 1,
            unit: "pcs",
            recipeId: "quick-omelette",
            recipeTitle: "Savory Tomato & Spinach Omelette",
        },
        {
            id: "beh-3",
            timestamp: new Date(now - 1000 * 60 * 60 * 28).toISOString(),
            type: "cooked",
            itemName: "Paneer",
            category: "Dairy",
            quantity: 200,
            unit: "grams",
            recipeId: "spinach-paneer-curry",
            recipeTitle: "Spinach Paneer Curry",
        },
        {
            id: "beh-4",
            timestamp: new Date(now - 1000 * 60 * 60 * 72).toISOString(),
            type: "wasted",
            itemName: "Coriander",
            category: "Vegetables",
            quantity: 1,
            unit: "bunch",
            notes: "Explicitly marked spoiled by user",
        },
    ];
}
function getInitialRescuePlan() {
    return {
        id: "active-rescue-plan-1",
        createdAt: BASE_ISO_STRING,
        title: "3-Day Food-Waste Rescue Plan",
        targetDurationDays: 3,
        status: "active",
        progress: 33,
        rescuedItemCount: 4,
        estimatedSavingsINR: 320,
        meals: [
            {
                id: "meal-today-dinner",
                dayIndex: 0,
                mealSlot: "Dinner",
                recipeId: "caramelized-banana-pancakes",
                recipeTitle: "Caramelized Banana Pancakes",
                cookingTimeMinutes: 15,
                status: "completed",
                completedAt: new Date(BASE_TIMESTAMP - 1000 * 60 * 60 * 3).toISOString(),
                rescuedIngredients: [
                    {
                        inventoryItemId: "sample-bananas",
                        name: "Bananas",
                        plannedQuantity: 2,
                        unit: "pcs",
                        priorityScore: 85,
                        actualConsumedQuantity: 2,
                        consumptionStatus: "consumed",
                    },
                ],
                consumptionRecords: [
                    {
                        inventoryItemId: "sample-bananas",
                        name: "Bananas",
                        quantityDeducted: 2,
                        unit: "pcs",
                        timestamp: new Date(BASE_TIMESTAMP - 1000 * 60 * 60 * 3).toISOString(),
                    },
                ],
            },
            {
                id: "meal-tomorrow-lunch",
                dayIndex: 1,
                mealSlot: "Lunch",
                recipeId: "spinach-paneer-curry",
                recipeTitle: "Spinach Paneer Curry",
                cookingTimeMinutes: 25,
                status: "scheduled",
                rescuedIngredients: [
                    {
                        inventoryItemId: "sample-spinach",
                        name: "Spinach",
                        plannedQuantity: 1,
                        unit: "bunch",
                        priorityScore: 78,
                        consumptionStatus: "pending",
                    },
                    {
                        inventoryItemId: "sample-paneer",
                        name: "Paneer",
                        plannedQuantity: 200,
                        unit: "grams",
                        priorityScore: 65,
                        consumptionStatus: "pending",
                    },
                ],
                consumptionRecords: [],
            },
            {
                id: "meal-day3-dinner",
                dayIndex: 2,
                mealSlot: "Dinner",
                recipeId: "tomato-egg-rice",
                recipeTitle: "Tomato Egg Rice",
                cookingTimeMinutes: 15,
                status: "scheduled",
                rescuedIngredients: [
                    {
                        inventoryItemId: "sample-tomatoes",
                        name: "Tomatoes",
                        plannedQuantity: 3,
                        unit: "pcs",
                        priorityScore: 60,
                        consumptionStatus: "pending",
                    },
                    {
                        inventoryItemId: "sample-cooked-rice",
                        name: "Cooked Basmati Rice",
                        plannedQuantity: 1,
                        unit: "bowl",
                        priorityScore: 90,
                        consumptionStatus: "pending",
                    },
                ],
                consumptionRecords: [],
            },
        ],
    };
}
