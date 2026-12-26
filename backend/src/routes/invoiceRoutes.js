const express = require("express");
const mongoose = require("mongoose");
const Invoice = require("../models/Invoice");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();
const AI_SERVICE_URL = (process.env.AI_SERVICE_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

// Require authentication for all invoice and insights endpoints.
router.use(protect);

// POST / - Create a new invoice
router.post("/", async (req, res) => {
  try {
    const { invoiceNumber, clientName, amount, dueDate, status } = req.body || {};

    if (
      !invoiceNumber ||
      !clientName ||
      amount === undefined ||
      amount === null ||
      !dueDate
    ) {
      return res.status(400).json({
        success: false,
        message: "invoiceNumber, clientName, amount, and dueDate are required.",
      });
    }

    const invoiceData = {
      user: req.user._id,
      invoiceNumber,
      clientName,
      amount,
      dueDate,
    };

    if (status !== undefined) {
      invoiceData.status = status;
    }

    const invoice = await Invoice.create(invoiceData);

    return res.status(201).json({
      success: true,
      message: "Invoice created successfully.",
      data: invoice,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An invoice with that invoiceNumber already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create invoice.",
      error: error.message,
    });
  }
});

// GET / - Retrieve all invoices (newest first)
router.get("/", async (req, res) => {
  try {
    const invoices = await Invoice.find({ user: req.user._id }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Invoices retrieved successfully.",
      count: invoices.length,
      data: invoices,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve invoices.",
      error: error.message,
    });
  }
});

// GET /insights - Analyze invoices via the Python FastAPI AI service
// Registered before any /:id route so "insights" is not treated as an ID.
router.get("/insights", async (req, res) => {
  try {
    const invoices = await Invoice.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();

    const payload = {
      invoices: invoices.map((invoice) => ({
        invoiceNumber: invoice.invoiceNumber,
        clientName: invoice.clientName,
        amount: invoice.amount,
        dueDate:
          invoice.dueDate instanceof Date
            ? invoice.dueDate.toISOString()
            : String(invoice.dueDate),
        status: invoice.status,
      })),
    };

    let aiResponse;
    try {
      aiResponse = await fetch(`${AI_SERVICE_URL}/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(5000),
      });
    } catch (networkError) {
      const isTimeout =
        networkError.name === "TimeoutError" || networkError.name === "AbortError";

      return res.status(503).json({
        success: false,
        message: isTimeout
          ? "AI analytics service timed out. Please try again shortly."
          : "AI analytics service is currently unavailable. Please ensure the FastAPI service is running.",
      });
    }

    const aiBody = await aiResponse.json().catch(() => null);

    if (!aiResponse.ok || !aiBody?.success) {
      const detail =
        (typeof aiBody?.detail === "string" && aiBody.detail) ||
        aiBody?.message ||
        "AI analytics service returned an unexpected error.";

      return res.status(502).json({
        success: false,
        message: detail,
      });
    }

    return res.status(200).json({
      success: true,
      message: aiBody.message || "Invoice insights retrieved successfully.",
      data: aiBody.data,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to generate invoice insights.",
      error: error.message,
    });
  }
});

// PUT /:id - Update an invoice by MongoDB ID
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid invoice ID.",
      });
    }

    const { invoiceNumber, clientName, amount, dueDate, status } = req.body || {};
    const updates = {};

    if (invoiceNumber !== undefined) updates.invoiceNumber = invoiceNumber;
    if (clientName !== undefined) updates.clientName = clientName;
    if (amount !== undefined) updates.amount = amount;
    if (dueDate !== undefined) updates.dueDate = dueDate;
    if (status !== undefined) updates.status = status;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one valid field to update.",
      });
    }

    const updatedInvoice = await Invoice.findOneAndUpdate(
      { _id: id, user: req.user._id },
      updates,
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!updatedInvoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Invoice updated successfully.",
      data: updatedInvoice,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An invoice with that invoiceNumber already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid invoice ID.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update invoice.",
      error: error.message,
    });
  }
});

// DELETE /:id - Delete an invoice by MongoDB ID
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid invoice ID.",
      });
    }

    const deletedInvoice = await Invoice.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!deletedInvoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Invoice deleted successfully.",
      data: deletedInvoice,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid invoice ID.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to delete invoice.",
      error: error.message,
    });
  }
});

module.exports = router;
