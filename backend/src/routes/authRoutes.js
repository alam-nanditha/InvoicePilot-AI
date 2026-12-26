const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_CURRENCIES = ["INR", "USD", "EUR", "GBP"];
const SALT_ROUNDS = 12;

const signToken = (userId, expiresIn) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    const err = new Error("JWT_SECRET is not configured on the server.");
    err.statusCode = 500;
    throw err;
  }
  return jwt.sign({ userId }, secret, { expiresIn });
};

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    const trimmedName = typeof name === "string" ? name.trim() : "";
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!trimmedName || trimmedName.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Full name must be at least 2 characters.",
      });
    }

    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters.",
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = signToken(user._id, process.env.JWT_EXPIRES_IN || "7d");

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Failed to create account.",
    });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body || {};
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (typeof password !== "string" || !password) {
      return res.status(400).json({
        success: false,
        message: "Password is required.",
      });
    }

    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const expiresIn = rememberMe ? "30d" : "1d";
    const token = signToken(user._id, expiresIn);

    return res.status(200).json({
      success: true,
      message: "Signed in successfully.",
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Failed to sign in.",
    });
  }
});

// GET /api/auth/me (protected)
router.get("/me", protect, async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user.toJSON(),
  });
});

// PUT /api/auth/profile (protected)
router.put("/profile", protect, async (req, res) => {
  try {
    const {
      name,
      businessName,
      phone,
      currency,
      invoicePrefix,
      defaultDueDays,
      notifications,
    } = req.body || {};

    const updates = {};

    if (name !== undefined) {
      const trimmed = typeof name === "string" ? name.trim() : "";
      if (trimmed.length < 2 || trimmed.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Full name must be between 2 and 100 characters.",
        });
      }
      updates.name = trimmed;
    }

    if (businessName !== undefined) {
      if (typeof businessName !== "string" || businessName.trim().length > 120) {
        return res.status(400).json({
          success: false,
          message: "Business name must not exceed 120 characters.",
        });
      }
      updates.businessName = businessName.trim();
    }

    if (phone !== undefined) {
      if (typeof phone !== "string" || phone.trim().length > 30) {
        return res.status(400).json({
          success: false,
          message: "Phone number must not exceed 30 characters.",
        });
      }
      updates.phone = phone.trim();
    }

    if (currency !== undefined) {
      if (!ALLOWED_CURRENCIES.includes(currency)) {
        return res.status(400).json({
          success: false,
          message: `Currency must be one of: ${ALLOWED_CURRENCIES.join(", ")}.`,
        });
      }
      updates.currency = currency;
    }

    if (invoicePrefix !== undefined) {
      const cleaned = typeof invoicePrefix === "string" ? invoicePrefix.trim().toUpperCase() : "";
      if (!cleaned || cleaned.length > 12 || !/^[A-Z0-9_-]+$/.test(cleaned)) {
        return res.status(400).json({
          success: false,
          message: "Invoice prefix must be 1–12 characters (letters, numbers, hyphen, or underscore).",
        });
      }
      updates.invoicePrefix = cleaned;
    }

    if (defaultDueDays !== undefined) {
      const parsedDays = Number(defaultDueDays);
      if (!Number.isInteger(parsedDays) || parsedDays < 0 || parsedDays > 365) {
        return res.status(400).json({
          success: false,
          message: "Default due days must be a whole number between 0 and 365.",
        });
      }
      updates.defaultDueDays = parsedDays;
    }

    if (notifications !== undefined) {
      if (typeof notifications !== "object" || notifications === null) {
        return res.status(400).json({
          success: false,
          message: "Notifications must be an object.",
        });
      }
      updates.notifications = {
        overdueAlerts: Boolean(
          notifications.overdueAlerts !== undefined
            ? notifications.overdueAlerts
            : req.user.notifications?.overdueAlerts
        ),
        weeklySummary: Boolean(
          notifications.weeklySummary !== undefined
            ? notifications.weeklySummary
            : req.user.notifications?.weeklySummary
        ),
        paymentReceived: Boolean(
          notifications.paymentReceived !== undefined
            ? notifications.paymentReceived
            : req.user.notifications?.paymentReceived
        ),
      };
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one setting field to update.",
      });
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
      returnDocument: "after",
      runValidators: true,
    });

    return res.status(200).json({
      success: true,
      message: "Settings saved successfully.",
      user: updatedUser.toJSON(),
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update settings.",
    });
  }
});

// PUT /api/auth/password (protected)
router.put("/password", protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (typeof currentPassword !== "string" || !currentPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password is required.",
      });
    }

    if (typeof newPassword !== "string" || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters.",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from your current password.",
      });
    }

    const user = await User.findById(req.user._id).select("+password");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    user.password = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update password.",
    });
  }
});

module.exports = router;
