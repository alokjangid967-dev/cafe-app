const mongoose = require("mongoose");

// Sub-schema: Individual option within a customization group
const customizationOptionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Option name is required"],
      trim: true
    },
    extraPrice: {
      type: Number,
      default: 0,
      min: [0, "Extra price cannot be negative"]
    },
    isDefault: {
      type: Boolean,
      default: false
    }
  },
  { _id: true }
);

// Sub-schema: A group of customization options (e.g. "Size", "Toppings")
const customizationGroupSchema = new mongoose.Schema(
  {
    groupName: {
      type: String,
      required: [true, "Group name is required"],
      trim: true
    },
    type: {
      type: String,
      enum: ["SINGLE", "MULTIPLE"],
      default: "SINGLE"
    },
    required: {
      type: Boolean,
      default: false
    },
    minSelect: {
      type: Number,
      default: 0,
      min: 0
    },
    maxSelect: {
      type: Number,
      default: 1,
      min: 1
    },
    options: {
      type: [customizationOptionSchema],
      validate: {
        validator: function (arr) {
          return arr.length >= 1;
        },
        message: "At least one option is required per group"
      }
    }
  },
  { _id: true }
);

const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
      minlength: [2, "Item name must be at least 2 characters"]
    },

    description: {
      type: String,
      trim: true
    },

    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"]
    },

    images: {
      type: [String],
      default: [],
      validate: {
        validator: function (arr) {
          return arr.length <= 5;
        },
        message: "Maximum 5 images allowed"
      }
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Please assign a category to this item"]
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    isAvailable: {
      type: Boolean,
      default: true
    },

    isVeg: {
      type: Boolean,
      default: true
    },

    preparationTime: {
      type: Number,
      default: 0,
      min: [0, "Preparation time cannot be negative"]
    },

    // Generic customization system — works for any item type
    customizations: {
      type: [customizationGroupSchema],
      default: []
    }
  },
  { timestamps: true }
);

menuItemSchema.index({ name: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model("MenuItem", menuItemSchema);