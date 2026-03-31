// models/NotificationModel.js

const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
    },

    title: { 
      type: String, 
    },

    message: { 
      type: String, 
    },

    source: { 
      type: String, 
      default: "system"   // system, admin, user etc. 
    },

    userDetails: {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      name: { type: String },
      email: { type: String },
      phone: { type: String },
      bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking" },
      paymentMode: { 
        type: String, 
        enum: ["cash", "online", "wallet"], 
        default: "cash" 
      },
    },

    type: { 
      type: String, 
      default: "General" // e.g. General, Booking, Payment, Reminder
    },

    status: { 
      type: String, 
      enum: ["unread", "read"], 
      default: "unread" 
    },

    isRead: { 
      type: Boolean, 
      default: false 
    },
  },
  { timestamps: true }
);

const NotificationModel = mongoose.model("Notification", notificationSchema);

module.exports = NotificationModel;
