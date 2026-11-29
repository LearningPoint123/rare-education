import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Invoice from "@/models/Invoice";
import Customer from "@/models/Customer";
import CompanySetting from "@/models/CompanySetting";
import { numberToIndianWords } from "@/lib/numberToWords";

// Auto-seed sample invoices for Rare Education if empty
const SAMPLE_INVOICES = [
  {
    documentType: "tax_invoice",
    invoiceNumber: "INV-2026-0001",
    financialYear: "2026-27",
    invoiceDate: "2026-04-10",
    dueDate: "2026-04-25",
    referenceNo: "RARE/SAM/2026/014",
    courseName: "MBBS in Uzbekistan (Samarkand State)",
    targetCountry: "Uzbekistan",
    customerName: "SHAFAYAT HUSSAIN",
    customerCompany: "Shafayat Hussain Student File",
    customerGstin: "07ABPPH7022M3ZA",
    customerAddress: "649/12, Okhla, Zakir Nagar, New Delhi",
    customerCity: "Delhi",
    customerState: "Delhi",
    customerStateCode: "07",
    customerPincode: "110025",
    customerPhone: "9560961649",
    customerEmail: "shafayat@example.com",
    items: [
      {
        itemName: "Overseas University Processing & Documentation Fee",
        description: "Official Admission Letter & Ministry Approval Charges for Samarkand State Medical University",
        hsnSac: "9992",
        quantity: 1,
        unit: "Service",
        rate: 100000,
        discountPercent: 0,
        discountAmount: 0,
        taxableValue: 100000,
        gstRate: 18,
        cgstRate: 0,
        cgstAmount: 0,
        sgstRate: 0,
        sgstAmount: 0,
        igstRate: 18,
        igstAmount: 18000,
        totalAmount: 118000,
      },
    ],
    subtotal: 100000,
    discountTotal: 0,
    taxableAmount: 100000,
    cgstTotal: 0,
    sgstTotal: 0,
    igstTotal: 18000,
    taxTotal: 18000,
    grandTotal: 118000,
    amountInWords: "One Lakh Eighteen Thousand Rupees Only",
    bankName: "ICICI Bank",
    bankAccountName: "Rare Education Consultancy Pvt Ltd",
    bankAccountNo: "070705002637",
    bankIfsc: "ICIC0000707",
    bankBranch: "Nagaon",
    bankUpiId: "070705002637@icici",
    termsAndConditions: "1. Payment is non-refundable upon visa issuance.\n2. Invoices subject to realization.",
    signatoryName: "Rahul / Director",
    status: "paid",
    paymentMode: "Bank Transfer / NEFT",
    paymentReference: "NEFT-ICICI-992817291",
  },
  {
    documentType: "fee_receipt",
    invoiceNumber: "FEE-2026-0002",
    financialYear: "2026-27",
    invoiceDate: "2026-04-18",
    dueDate: "2026-04-18",
    referenceNo: "RARE/KAZ/2026/089",
    courseName: "MBBS in Kazakhstan (Kazakh National)",
    targetCountry: "Kazakhstan",
    customerName: "AARAV RAJPUT",
    customerCompany: "Rajput Admissions",
    customerGstin: "",
    customerAddress: "Flat 402, Royal Residency, Gomti Nagar",
    customerCity: "Lucknow",
    customerState: "Uttar Pradesh",
    customerStateCode: "09",
    customerPincode: "226010",
    customerPhone: "9876543211",
    customerEmail: "aarav.rajput@example.com",
    items: [
      {
        itemName: "1st Year Tuition & Hostel Advance Deposit",
        description: "Official University Seat Confirmation & Hostel Reservation",
        hsnSac: "9992",
        quantity: 1,
        unit: "Package",
        rate: 250000,
        discountPercent: 0,
        discountAmount: 0,
        taxableValue: 250000,
        gstRate: 0,
        cgstRate: 0,
        cgstAmount: 0,
        sgstRate: 0,
        sgstAmount: 0,
        igstRate: 0,
        igstAmount: 0,
        totalAmount: 250000,
      },
    ],
    subtotal: 250000,
    discountTotal: 0,
    taxableAmount: 250000,
    cgstTotal: 0,
    sgstTotal: 0,
    igstTotal: 0,
    taxTotal: 0,
    grandTotal: 250000,
    amountInWords: "Two Lakh Fifty Thousand Rupees Only",
    bankName: "ICICI Bank",
    bankAccountName: "Rare Education Consultancy Pvt Ltd",
    bankAccountNo: "070705002637",
    bankIfsc: "ICIC0000707",
    bankBranch: "Nagaon",
    bankUpiId: "070705002637@icici",
    termsAndConditions: "Receipt issued against official university confirmation.",
    signatoryName: "Rahul / Director",
    status: "paid",
    paymentMode: "UPI / QR",
    paymentReference: "UPI-409182390192",
  },
  {
    documentType: "estimate",
    invoiceNumber: "EST-2026-0003",
    financialYear: "2026-27",
    invoiceDate: "2026-05-02",
    dueDate: "2026-05-15",
    referenceNo: "EST/RUS/2026/041",
    courseName: "MBBS in Russia (Bashkir State)",
    targetCountry: "Russia",
    customerName: "PRIYA NAIR",
    customerCompany: "Nair Family Education",
    customerGstin: "",
    customerAddress: "45, Green Park Road, Indiranagar",
    customerCity: "Bengaluru",
    customerState: "Karnataka",
    customerStateCode: "29",
    customerPincode: "560038",
    customerPhone: "9845012345",
    customerEmail: "priya.nair@example.com",
    items: [
      {
        itemName: "Comprehensive 6-Year MBBS Guidance & Apostille Package",
        description: "Complete Ministry verification, translation, student visa, and airport reception package",
        hsnSac: "9992",
        quantity: 1,
        unit: "Service",
        rate: 85000,
        discountPercent: 5,
        discountAmount: 4250,
        taxableValue: 80750,
        gstRate: 18,
        cgstRate: 0,
        cgstAmount: 0,
        sgstRate: 0,
        sgstAmount: 0,
        igstRate: 18,
        igstAmount: 14535,
        totalAmount: 95285,
      },
    ],
    subtotal: 85000,
    discountTotal: 4250,
    taxableAmount: 80750,
    cgstTotal: 0,
    sgstTotal: 0,
    igstTotal: 14535,
    taxTotal: 14535,
    grandTotal: 95285,
    amountInWords: "Ninety Five Thousand Two Hundred Eighty Five Rupees Only",
    bankName: "ICICI Bank",
    bankAccountName: "Rare Education Consultancy Pvt Ltd",
    bankAccountNo: "070705002637",
    bankIfsc: "ICIC0000707",
    bankBranch: "Nagaon",
    bankUpiId: "070705002637@icici",
    termsAndConditions: "Estimate valid for 15 days from issuance date.",
    signatoryName: "Rahul / Director",
    status: "pending_approval",
    paymentMode: "Pending",
  },
];

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    // Check count and auto-seed if empty
    const count = await Invoice.countDocuments();
    if (count === 0) {
      await Invoice.insertMany(SAMPLE_INVOICES);

      // Also ensure default customers exist
      const custCount = await Customer.countDocuments();
      if (custCount === 0) {
        await Customer.create([
          {
            name: "SHAFAYAT HUSSAIN",
            companyName: "Shafayat Hussain Student File",
            gstin: "07ABPPH7022M3ZA",
            email: "shafayat@example.com",
            phone: "9560961649",
            billingAddress: "649/12, Okhla, Zakir Nagar, New Delhi",
            city: "Delhi",
            state: "Delhi",
            stateCode: "07",
            pincode: "110025",
            gstType: "Regular",
          },
          {
            name: "AARAV RAJPUT",
            companyName: "Rajput Admissions",
            email: "aarav.rajput@example.com",
            phone: "9876543211",
            billingAddress: "Flat 402, Royal Residency, Gomti Nagar",
            city: "Lucknow",
            state: "Uttar Pradesh",
            stateCode: "09",
            pincode: "226010",
            gstType: "Unregistered",
          },
        ]);
      }
    }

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
