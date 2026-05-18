const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ MongoDB Connected Successfully");
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error.message);
    // In development allow server to continue starting so we can debug frontend
    // and other services even if MongoDB isn't available. Do not exit the process here.
  }
};

module.exports = connectDB;
