import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Invoice from "@/models/Invoice";
import CompanySetting from "@/models/CompanySetting";
import { numberToIndianWords } from "@/lib/numberToWords";

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "All";
    const documentType = searchParams.get("documentType") || "All";

    const query: Record<string, any> = {};

    if (status !== "All") {
      query.status = status;
    }

    if (documentType !== "All") {
      query.documentType = documentType;
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query.$or = [
        { invoiceNumber: regex },
        { customerName: regex },
        { customerPhone: regex },
        { referenceNo: regex },
        { courseName: regex },
      ];
    }

    const invoices = await Invoice.find(query).sort({ createdAt: -1 }).lean();

    // Calculate aggregated metrics
    const allInvoices = await Invoice.find().lean();
    let totalInvoiced = 0;
    let totalPaid = 0;
    let totalPending = 0;
    let pendingApprovalCount = 0;
    let approvedCount = 0;

    for (const inv of allInvoices) {
      totalInvoiced += inv.grandTotal || 0;
      if (inv.status === "paid") {
        totalPaid += inv.grandTotal || 0;
      } else if (inv.status === "pending_approval" || inv.status === "issued" || inv.status === "draft") {
        totalPending += inv.grandTotal || 0;
      }
      if (inv.status === "pending_approval") pendingApprovalCount++;
      if (inv.status === "approved" || inv.status === "paid" || inv.status === "issued") approvedCount++;
    }

    return NextResponse.json({
      success: true,
      invoices,
      total: invoices.length,
      metrics: {
        totalInvoiced,
        totalPaid,
        totalPending,
        totalCount: allInvoices.length,
        pendingApprovalCount,
        approvedCount,
      },
    });
  } catch (err: any) {
    console.error("GET /api/invoices error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch invoices" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    // Fetch company settings for default bank and prefix
    let company = await CompanySetting.findOne().lean();
    if (!company) {
      company = await CompanySetting.create({});
    }

    // Determine prefix
    const docType = body.documentType || "tax_invoice";
    let prefix = company.taxInvoicePrefix || "INV-";
    if (docType === "bill_of_supply") prefix = company.nonTaxInvoicePrefix || "BOS-";
    if (docType === "estimate") prefix = company.estimatePrefix || "EST-";
    if (docType === "fee_receipt") prefix = company.feeReceiptPrefix || "FEE-";

    // Auto-generate next sequence number if not provided
    let invoiceNumber = body.invoiceNumber;
    if (!invoiceNumber) {
      const year = company.financialYear || "2026-27";
      const totalDocs = await Invoice.countDocuments({ documentType: docType });
      const nextSeq = String(totalDocs + 1).padStart(4, "0");
      invoiceNumber = `${prefix}${year.split("-")[0]}-${nextSeq}`;
    }

    // Calculate item and invoice financial totals
    const items = (body.items || []).map((item: any) => {
      const qty = parseFloat(item.quantity) || 1;
      const rate = parseFloat(item.rate) || 0;
      const discountPercent = parseFloat(item.discountPercent) || 0;
      const rawSub = qty * rate;
      const discountAmount = Math.round((rawSub * (discountPercent / 100)) * 100) / 100;
      const taxableValue = Math.round((rawSub - discountAmount) * 100) / 100;
      const gstRate = parseFloat(item.gstRate) || 0;

      // Intra-state (Assam stateCode 18) vs Inter-state
      const customerStateCode = body.customerStateCode || "18";
      const isIntraState = customerStateCode === "18";

      let cgstRate = 0;
      let cgstAmount = 0;
      let sgstRate = 0;
      let sgstAmount = 0;
      let igstRate = 0;
      let igstAmount = 0;

      if (gstRate > 0) {
        if (isIntraState) {
          cgstRate = gstRate / 2;
          sgstRate = gstRate / 2;
          cgstAmount = Math.round(((taxableValue * cgstRate) / 100) * 100) / 100;
          sgstAmount = Math.round(((taxableValue * sgstRate) / 100) * 100) / 100;
        } else {
          igstRate = gstRate;
          igstAmount = Math.round(((taxableValue * igstRate) / 100) * 100) / 100;
        }
      }

      const totalAmount = Math.round((taxableValue + cgstAmount + sgstAmount + igstAmount) * 100) / 100;

      return {
        itemName: item.itemName,
        description: item.description || "",
        hsnSac: item.hsnSac || "9992",
        quantity: qty,
        unit: item.unit || "Service",
        rate,
        discountPercent,
        discountAmount,
        taxableValue,
        gstRate,
        cgstRate,
        cgstAmount,
        sgstRate,
        sgstAmount,
        igstRate,
        igstAmount,
        totalAmount,
      };
    });

    let subtotal = 0;
    let discountTotal = 0;
    let taxableAmount = 0;
    let cgstTotal = 0;
    let sgstTotal = 0;
    let igstTotal = 0;

    for (const it of items) {
      subtotal += it.rate * it.quantity;
      discountTotal += it.discountAmount;
      taxableAmount += it.taxableValue;
      cgstTotal += it.cgstAmount;
      sgstTotal += it.sgstAmount;
      igstTotal += it.igstAmount;
    }

    subtotal = Math.round(subtotal * 100) / 100;
    discountTotal = Math.round(discountTotal * 100) / 100;
    taxableAmount = Math.round(taxableAmount * 100) / 100;
    cgstTotal = Math.round(cgstTotal * 100) / 100;
    sgstTotal = Math.round(sgstTotal * 100) / 100;
    igstTotal = Math.round(igstTotal * 100) / 100;
    const taxTotal = Math.round((cgstTotal + sgstTotal + igstTotal) * 100) / 100;
    const grandTotal = Math.round((taxableAmount + taxTotal) * 100) / 100;
    const amountInWords = numberToIndianWords(grandTotal);

    const newInvoice = await Invoice.create({
      documentType: docType,
      invoiceNumber,
      financialYear: body.financialYear || company.financialYear || "2026-27",
      invoiceDate: body.invoiceDate || new Date().toISOString().split("T")[0],
      dueDate: body.dueDate || new Date().toISOString().split("T")[0],
      referenceNo: body.referenceNo || "",
      courseName: body.courseName || "Overseas MBBS Admission",
      targetCountry: body.targetCountry || "Uzbekistan",

      customerName: body.customerName,
      customerCompany: body.customerCompany || "",
      customerGstin: body.customerGstin || "",
      customerAddress: body.customerAddress,
      customerCity: body.customerCity,
      customerState: body.customerState,
      customerStateCode: body.customerStateCode || "07",
      customerPincode: body.customerPincode || "",
      customerPhone: body.customerPhone,
      customerEmail: body.customerEmail || "",

      items,
      subtotal,
      discountTotal,
      taxableAmount,
      cgstTotal,
      sgstTotal,
      igstTotal,
      taxTotal,
      grandTotal,
      amountInWords,

      bankName: company.bankName,
      bankAccountName: company.bankAccountName,
      bankAccountNo: company.bankAccountNo,
      bankIfsc: company.bankIfsc,
      bankBranch: company.bankBranch,
      bankUpiId: company.bankUpiId,
      termsAndConditions: body.termsAndConditions || company.termsAndConditions,
      signatoryName: body.signatoryName || company.signatoryName,
      notes: body.notes || "",

      status: body.status || "paid",
      paymentMode: body.paymentMode || "Bank Transfer / NEFT",
      paymentReference: body.paymentReference || "",
      paidAt: body.status === "paid" ? new Date() : undefined,
    });

    return NextResponse.json(
      { success: true, invoice: newInvoice },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("POST /api/invoices error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to create invoice" },
      { status: 500 }
    );
  }
}
