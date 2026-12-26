const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Full name is required."],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters."],
      maxlength: [100, "Full name must not exceed 100 characters."],
    },
    email: {
      type: String,
      required: [true, "Email address is required."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address."],
    },
    password: {
      type: String,
      required: [true, "Password is required."],
      minlength: [8, "Password must be at least 8 characters."],
      select: false,
    },
    businessName: {
      type: String,
      default: "",
      trim: true,
      maxlength: [120, "Business name must not exceed 120 characters."],
    },
    phone: {
      type: String,
      default: "",
      trim: true,
      maxlength: [30, "Phone number must not exceed 30 characters."],
    },
    currency: {
      type: String,
      enum: ["INR", "USD", "EUR", "GBP"],
      default: "INR",
    },
    invoicePrefix: {
      type: String,
      default: "INV",
      trim: true,
      uppercase: true,
      maxlength: [12, "Invoice prefix must not exceed 12 characters."],
    },
    defaultDueDays: {
      type: Number,
      default: 30,
      min: [0, "Default due days cannot be negative."],
      max: [365, "Default due days cannot exceed 365."],
    },
    notifications: {
      overdueAlerts: {
        type: Boolean,
        default: true,
      },
      weeklySummary: {
        type: Boolean,
        default: true,
      },
      paymentReceived: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model("User", userSchema);
