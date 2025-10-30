const mongoose = require("mongoose");
require("dotenv/config");

async function connect() {
  try {
    await mongoose.connect(process.env.DB_URL, {});
    console.log("Database connection successful!");
  } catch (error) {
    console.log("Database connection error: " + error.message);
  }
}

module.exports = { connect };
