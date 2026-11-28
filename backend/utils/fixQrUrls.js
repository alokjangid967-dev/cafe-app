/**
 * One-time migration script
 * Run from backend folder: node utils/fixQrUrls.js
 *
 * Updates all Table documents whose qrCodeUrl contains "localhost"
 * to use the correct FRONTEND_URL from .env
 */

require("dotenv").config();
const mongoose = require("mongoose");
const Table = require("../models/Table");

const FRONTEND_URL = (
  process.env.FRONTEND_URL || "https://cafe-app-self.vercel.app"
).replace(/\/$/, "");

async function fixQrUrls() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Find all tables whose qrCodeUrl does not already use the target FRONTEND_URL
    const tables = await Table.find({
      qrCodeUrl: { $not: new RegExp(`^${FRONTEND_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/customer/`) },
    });

    console.log(`🔍 Found ${tables.length} table(s) needing QR URL update`);

    if (tables.length === 0) {
      console.log("✅ No tables need updating.");
      process.exit(0);
    }

    let updated = 0;
    for (const table of tables) {
      // qrCodeUrl format: <FRONTEND_URL>/customer/<userId>/table/<tableId>
      const parts = table.qrCodeUrl.split("/customer/");
      if (parts.length < 2) {
        console.warn(`⚠️  Skipping table ${table._id} — unexpected URL format: ${table.qrCodeUrl}`);
        continue;
      }

      const newUrl = `${FRONTEND_URL}/customer/${parts[1]}`;
      table.qrCodeUrl = newUrl;
      await table.save();

      console.log(`  ✔ Table #${table.tableNumber} → ${newUrl}`);
      updated++;
    }

    console.log(`\n🎉 Done! Updated ${updated} table(s).`);
    process.exit(0);
  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exit(1);
  }
}

fixQrUrls();
