const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    tableId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Table",
      required: true
    },

    items: [
      {
        menuItemId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "MenuItem",
          required: true
        },

        name: {
          type: String,
          required: true
        },

        price: {
          type: Number,
          required: true,
          min: 0
        },

        quantity: {
          type: Number,
          required: true,
          min: 1
        },

        // Snapshot of selected customizations
        customizations: [
          {
            groupName: { type: String },
            selected: [
              {
                name: { type: String },
                extraPrice: { type: Number, default: 0 }
              }
            ]
          }
        ],

        specialInstructions: {
          type: String,
          trim: true,
          maxlength: [500, "Instructions cannot exceed 500 characters"]
        },

        total: {
          type: Number,
          required: true,
          min: 0
        }
      }
    ],

    totalAmount: {
      type: Number,
      required: true,
      min: [0, "Total amount cannot be negative"]
    },

    status: {
      type: String,
      enum: ["PLACED", "SERVED", "COMPLETED"],
      default: "PLACED"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);