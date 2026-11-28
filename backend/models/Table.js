const mongoose = require("mongoose");

const tableSchema = new mongoose.Schema(
  {
    tableNumber: {
      type: Number,
      required: [true, "Table number is required"],
      min: [1, "Table number must be greater than 0"]
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    qrCodeUrl: {
      type: String,
      required: true,
      trim: true
    },

    status: {
      type: String,
      enum: ["AVAILABLE", "OCCUPIED"],
      default: "AVAILABLE"
    }
  },
  { timestamps: true }
);

tableSchema.index({ tableNumber: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model("Table", tableSchema);