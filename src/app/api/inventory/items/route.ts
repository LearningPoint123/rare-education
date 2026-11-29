import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import InventoryItem from "@/models/InventoryItem";
import InventoryCategory from "@/models/InventoryCategory";

const DEFAULT_CATEGORIES = [
  { name: "Grocery & Grains", code: "GROCERY", description: "Rice, Atta, Dal, Pulses, Cooking Oils and dry grocery." },
  { name: "Vegetables & Fresh Produce", code: "VEGETABLES", description: "Potatoes, Onions, Tomatoes and seasonal green vegetables." },
  { name: "Dairy & Poultry", code: "DAIRY", description: "Milk, Paneer, Curd, Butter, Ghee, Eggs." },
  { name: "Spices & Condiments", code: "SPICES", description: "Salt, Turmeric, Chilly, Masalas, Cooking sauces." },
  { name: "Fruits", code: "FRUITS", description: "Bananas, Apples, Oranges and seasonal fruits." },
  { name: "Snacks & Breakfast", code: "SNACKS", description: "Bread, Biscuits, Poha, Suji, Cornflakes, Tea, Sugar." },
  { name: "Kitchen Cleaning & Supplies", code: "CLEANING", description: "Dishwash, Soaps, Kitchen Towels, Dustbins." },
];

const DEFAULT_ITEMS = [
  {
    name: "Basmati / Kolam Rice (A-Grade)",
    itemCode: "ITM-RICE-01",
    categoryName: "Grocery & Grains",
    subcategory: "Rice & Grains",
    description: "Daily Indian student mess long grain rice",
    unit: "KG",
    openingQuantity: 100,
    openingStockRate: 65,
    openingStockValue: 6500,
    minStockAlert: 30,
    currentQuantity: 85,
    avgPurchaseRate: 65,
    currentStockValue: 5525,
    storageLocation: "Dry Grocery Store Room A",
    status: true,
  },
  {
    name: "Chakki Fresh Whole Wheat Atta",
    itemCode: "ITM-ATTA-01",
    categoryName: "Grocery & Grains",
    subcategory: "Flour & Atta",
    description: "Pure whole wheat flour for fresh rotis",
    unit: "KG",
    openingQuantity: 80,
    openingStockRate: 38,
    openingStockValue: 3040,
    minStockAlert: 25,
    currentQuantity: 60,
    avgPurchaseRate: 38,
    currentStockValue: 2280,
    storageLocation: "Dry Grocery Store Room A",
    status: true,
  },
  {
    name: "Arhar / Toor Dal (Polished)",
    itemCode: "ITM-DAL-01",
    categoryName: "Grocery & Grains",
    subcategory: "Pulses & Dal",
    description: "Premium yellow toor dal for lunch & dinner",
    unit: "KG",
    openingQuantity: 40,
    openingStockRate: 145,
    openingStockValue: 5800,
    minStockAlert: 15,
    currentQuantity: 28,
    avgPurchaseRate: 145,
    currentStockValue: 4060,
    storageLocation: "Dry Grocery Shelf 2",
    status: true,
  },
  {
    name: "Fortune Kachi Ghani Mustard Oil",
    itemCode: "ITM-OIL-01",
    categoryName: "Grocery & Grains",
    subcategory: "Edible Oils",
    description: "15-liter commercial cooking oil tin",
    unit: "TIN",
    openingQuantity: 10,
    openingStockRate: 2100,
    openingStockValue: 21000,
    minStockAlert: 3,
    currentQuantity: 2, // Low stock on purpose
    avgPurchaseRate: 2100,
    currentStockValue: 4200,
    storageLocation: "Oil Storage Rack",
    status: true,
  },
  {
    name: "Fresh Malai Paneer (Dairy)",
    itemCode: "ITM-PAN-01",
    categoryName: "Dairy & Poultry",
    subcategory: "Fresh Dairy",
    description: "Fresh cottage cheese for special dinner mess",
    unit: "KG",
    openingQuantity: 15,
    openingStockRate: 340,
    openingStockValue: 5100,
    minStockAlert: 5,
    currentQuantity: 12,
    avgPurchaseRate: 340,
    currentStockValue: 4080,
    storageLocation: "Deep Refrigerator 1",
    status: true,
  },
  {
    name: "Pasteurized Full Cream Milk",
    itemCode: "ITM-MILK-01",
    categoryName: "Dairy & Poultry",
    subcategory: "Fresh Dairy",
    description: "Daily breakfast tea and milk supply",
    unit: "LTR",
    openingQuantity: 30,
    openingStockRate: 62,
    openingStockValue: 1860,
    minStockAlert: 10,
    currentQuantity: 18,
    avgPurchaseRate: 62,
    currentStockValue: 1116,
    storageLocation: "Deep Refrigerator 2",
    status: true,
  },
  {
    name: "Red Onions (Nashik / Fresh)",
    itemCode: "ITM-ONION-01",
    categoryName: "Vegetables & Fresh Produce",
    subcategory: "Base Vegetables",
    description: "Daily essential cooking onions",
    unit: "KG",
    openingQuantity: 60,
    openingStockRate: 32,
    openingStockValue: 1920,
    minStockAlert: 20,
    currentQuantity: 15, // Low stock alert
    avgPurchaseRate: 32,
    currentStockValue: 480,
    storageLocation: "Ventilated Veg Crates",
    status: true,
  },
  {
    name: "Potatoes (Pahari Jyoti)",
    itemCode: "ITM-POTATO-01",
    categoryName: "Vegetables & Fresh Produce",
    subcategory: "Base Vegetables",
    description: "Large sound cooking potatoes",
    unit: "KG",
    openingQuantity: 80,
    openingStockRate: 24,
    openingStockValue: 1920,
    minStockAlert: 25,
    currentQuantity: 55,
    avgPurchaseRate: 24,
    currentStockValue: 1320,
    storageLocation: "Ventilated Veg Crates",
    status: true,
  },
  {
    name: "Tata Premium Tea (CTC)",
    itemCode: "ITM-TEA-01",
    categoryName: "Snacks & Breakfast",
    subcategory: "Beverages",
    description: "Morning and evening student chai",
    unit: "KG",
    openingQuantity: 15,
    openingStockRate: 390,
    openingStockValue: 5850,
    minStockAlert: 4,
    currentQuantity: 9,
    avgPurchaseRate: 390,
    currentStockValue: 3510,
    storageLocation: "Breakfast Storage Box",
    status: true,
  },
  {
    name: "Commercial Dishwash Liquid (5 Ltr)",
    itemCode: "ITM-CLEAN-01",
    categoryName: "Kitchen Cleaning & Supplies",
    subcategory: "Cleaning Consumables",
    description: "Kitchen utensil degreasing concentrate",
    unit: "CAN" as any,
    openingQuantity: 6,
    openingStockRate: 480,
    openingStockValue: 2880,
    minStockAlert: 2,
    currentQuantity: 4,
    avgPurchaseRate: 480,
    currentStockValue: 1920,
    storageLocation: "Cleaning Chemicals Rack",
    status: true,
  },
];

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    // Auto-seed if empty
    const count = await InventoryItem.countDocuments();
    if (count === 0) {
      // Seed categories first
      const catCount = await InventoryCategory.countDocuments();
      if (catCount === 0) {
        await InventoryCategory.insertMany(DEFAULT_CATEGORIES);
      }
      await InventoryItem.insertMany(DEFAULT_ITEMS);
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "All";
    const lowStockOnly = searchParams.get("lowStock") === "true";

    const query: Record<string, any> = {};

    if (category !== "All") {
      query.categoryName = category;
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query.$or = [{ name: regex }, { itemCode: regex }, { subcategory: regex }];
    }

    let items = await InventoryItem.find(query).sort({ categoryName: 1, name: 1 }).lean();

    if (lowStockOnly) {
      items = items.filter((item) => item.currentQuantity <= item.minStockAlert);
    }

    // Calculate aggregated inventory stats
    const allItems = await InventoryItem.find().lean();
    let totalStockValue = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    for (const item of allItems) {
      totalStockValue += (item.currentQuantity || 0) * (item.avgPurchaseRate || 0);
      if (item.currentQuantity <= 0) {
        outOfStockCount++;
      } else if (item.currentQuantity <= item.minStockAlert) {
        lowStockCount++;
      }
    }

    const categories = await InventoryCategory.find({ status: true }).sort({ name: 1 }).lean();

    return NextResponse.json({
      success: true,
      items,
      total: items.length,
      categories: categories.map((c) => c.name),
      stats: {
        totalItems: allItems.length,
        totalStockValue: Math.round(totalStockValue),
        lowStockCount,
        outOfStockCount,
      },
    });
  } catch (err: any) {
    console.error("GET /api/inventory/items error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch inventory items" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    if (!body.name || !body.categoryName) {
      return NextResponse.json(
        { success: false, error: "Item name and category are required." },
        { status: 400 }
      );
    }

    // Generate SKU / Item Code if not provided
    let itemCode = body.itemCode;
    if (!itemCode) {
      const cleanPrefix = body.name.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase() || "ITM";
      const total = await InventoryItem.countDocuments();
      itemCode = `ITM-${cleanPrefix}-${String(total + 1).padStart(3, "0")}`;
    }

    const currentQty = parseFloat(body.currentQuantity) || parseFloat(body.openingQuantity) || 0;
    const rate = parseFloat(body.avgPurchaseRate) || parseFloat(body.openingStockRate) || 0;
    const currentStockValue = Math.round(currentQty * rate * 100) / 100;

    const newItem = await InventoryItem.create({
      name: body.name,
      itemCode,
      categoryName: body.categoryName,
      subcategory: body.subcategory || "",
      description: body.description || "",
      unit: body.unit || "KG",
      openingQuantity: parseFloat(body.openingQuantity) || currentQty,
      openingStockRate: parseFloat(body.openingStockRate) || rate,
      openingStockValue: currentStockValue,
      minStockAlert: parseFloat(body.minStockAlert) || 10,
      currentQuantity: currentQty,
      avgPurchaseRate: rate,
      currentStockValue,
      storageLocation: body.storageLocation || "Main Hostel Kitchen Store",
      status: body.status !== undefined ? body.status : true,
    });

    return NextResponse.json({ success: true, item: newItem }, { status: 201 });
  } catch (err: any) {
    console.error("POST /api/inventory/items error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to create inventory item" },
      { status: 500 }
    );
  }
}
