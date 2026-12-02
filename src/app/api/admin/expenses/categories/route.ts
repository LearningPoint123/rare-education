import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import ExpenseCategory from "@/models/ExpenseCategory";
import OfficeExpense from "@/models/OfficeExpense";

const DEFAULT_CATEGORIES = [
  {
    name: "Office Rent & Lease",
    description: "Monthly office rent, co-working fees & security deposits",
    color: "indigo",
    monthlyBudget: 60000,
  },
  {
    name: "Electricity & Utilities",
    description: "Electricity bills, water charges, generator fuel & society maintenance",
    color: "amber",
    monthlyBudget: 15000,
  },
  {
    name: "Internet & Telecom",
    description: "Broadband fiber, office mobile recharges, VoIP & landline bills",
    color: "cyan",
    monthlyBudget: 8000,
  },
  {
    name: "Marketing & Ads",
    description: "Meta/Google ads, seminars, education fairs, banners & lead campaigns",
    color: "purple",
    monthlyBudget: 50000,
  },
  {
    name: "Travel & Conveyance",
    description: "Local cab/auto fare, fuel, flights, hotel stays & embassy visits",
    color: "blue",
    monthlyBudget: 25000,
  },
  {
    name: "Office Supplies & Stationery",
    description: "Paper, pens, files, folders, printer ink & student welcome kits",
    color: "teal",
    monthlyBudget: 10000,
  },
  {
    name: "Tea, Snacks & Hospitality",
    description: "Daily tea/coffee, water cans, guest refreshments & parent hospitality",
    color: "emerald",
    monthlyBudget: 12000,
  },
  {
    name: "Software, IT & Hosting",
    description: "Domains, cloud servers, CRM tools, Zoom, Canva & IT accessories",
    color: "blue",
    monthlyBudget: 15000,
  },
  {
    name: "Printing & Brochures",
    description: "University prospectuses, flyers, flex banners & admission kits",
    color: "orange",
    monthlyBudget: 15000,
  },
  {
    name: "Repairs & Maintenance",
    description: "AC servicing, electrical/plumbing repairs, cleaning & housekeeping",
    color: "rose",
    monthlyBudget: 10000,
  },
  {
    name: "Courier & Documentation",
    description: "DHL/BlueDart courier, apostille fees, notary & legal compliance",
    color: "slate",
    monthlyBudget: 10000,
  },
  {
    name: "Miscellaneous",
    description: "General petty office expenses and ad-hoc purchases",
    color: "slate",
    monthlyBudget: 8000,
  },
];

async function seedDefaultCategories() {
  const count = await ExpenseCategory.countDocuments();
  if (count === 0) {
    await ExpenseCategory.insertMany(DEFAULT_CATEGORIES);
  }
}

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    await seedDefaultCategories();

    const { searchParams } = new URL(req.url);
    const now = new Date();
    const targetMonth =
      searchParams.get("month") ||
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    const [categories, monthExpenses] = await Promise.all([
      ExpenseCategory.find().sort({ name: 1 }).lean(),
      OfficeExpense.find({
        expenseDate: { $regex: `^${targetMonth}` },
        approvalStatus: { $ne: "Rejected" },
      }).lean(),
    ]);

    const spentByCategory = new Map<string, { spent: number; count: number }>();
    for (const exp of monthExpenses) {
      const entry = spentByCategory.get(exp.category) || { spent: 0, count: 0 };
      entry.spent += Number(exp.totalAmount) || 0;
      entry.count += 1;
      spentByCategory.set(exp.category, entry);
    }

    const enriched = categories.map((cat) => {
      const stats = spentByCategory.get(cat.name) || { spent: 0, count: 0 };
      const budget = Number(cat.monthlyBudget) || 0;
      const utilizationPercent =
        budget > 0 ? Math.round((stats.spent / budget) * 100) : 0;
      return {
        ...cat,
        monthSpent: stats.spent,
        monthCount: stats.count,
        utilizationPercent,
        isOverBudget: budget > 0 && stats.spent > budget,
      };
    });

    const totalMonthlyBudget = enriched.reduce(
      (acc, c) => acc + (c.isActive ? Number(c.monthlyBudget) || 0 : 0),
      0
    );
    const totalMonthlySpent = enriched.reduce((acc, c) => acc + c.monthSpent, 0);

    return NextResponse.json({
      success: true,
      month: targetMonth,
      categories: enriched,
      summary: {
        totalCategories: enriched.length,
        totalMonthlyBudget,
        totalMonthlySpent,
        overBudgetCount: enriched.filter((c) => c.isOverBudget).length,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error loading expense categories";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json(
        { success: false, error: "Category name is required" },
        { status: 400 }
      );
    }

    const existing = await ExpenseCategory.findOne({
      name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    });
    if (existing) {
      return NextResponse.json(
        { success: false, error: `Category "${name}" already exists` },
        { status: 409 }
      );
    }

    const category = await ExpenseCategory.create({
      name,
      description: String(body.description || "").trim(),
      color: body.color || "blue",
      monthlyBudget: Math.max(0, Number(body.monthlyBudget) || 0),
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    });

    return NextResponse.json({
      success: true,
      message: `Category "${category.name}" created!`,
      category,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error creating category";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    if (!body.id) {
      return NextResponse.json(
        { success: false, error: "Category ID is required" },
        { status: 400 }
      );
    }

    const category = await ExpenseCategory.findById(body.id);
    if (!category) {
      return NextResponse.json(
        { success: false, error: "Category not found" },
        { status: 404 }
      );
    }

    const oldName = category.name;
    if (body.name !== undefined && String(body.name).trim()) {
      category.name = String(body.name).trim();
    }
    if (body.description !== undefined) category.description = String(body.description).trim();
    if (body.color !== undefined) category.color = body.color;
    if (body.monthlyBudget !== undefined) {
      category.monthlyBudget = Math.max(0, Number(body.monthlyBudget) || 0);
    }
    if (body.isActive !== undefined) category.isActive = Boolean(body.isActive);

    await category.save();

    // If renamed, update existing expenses referencing the old name
    if (oldName !== category.name) {
      await OfficeExpense.updateMany({ category: oldName }, { $set: { category: category.name } });
    }

    return NextResponse.json({
      success: true,
      message: `Category "${category.name}" updated!`,
      category,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error updating category";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Category ID is required" },
        { status: 400 }
      );
    }

    const cat = await ExpenseCategory.findById(id);
    if (!cat) {
      return NextResponse.json(
        { success: false, error: "Category not found" },
        { status: 404 }
      );
    }

    const usedCount = await OfficeExpense.countDocuments({ category: cat.name });
    if (usedCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete "${cat.name}" because ${usedCount} expense record(s) use it. Rename or deactivate it instead.`,
        },
        { status: 400 }
      );
    }

    await ExpenseCategory.findByIdAndDelete(id);
    return NextResponse.json({
      success: true,
      message: `Category "${cat.name}" deleted`,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error deleting category";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
