// src/lib/mongodb.js
import mongoose from "mongoose";

const MONGODB_URI = "mongodb+srv://mundkemohil_db_user:Mundke%4022@cluster1.i6ems7x.mongodb.net/growmore";

if (!MONGODB_URI) {
  throw new Error("❌ Please define the MONGODB_URI");
}

// Use global cache to avoid multiple connections in Next.js hot reload
let cached = global._mongoose;
if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  // Already connected
  if (cached.conn) return cached.conn;

  // Not connected yet — create a new connection
  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 20000, // 20s to find a server
      socketTimeoutMS: 60000,          // 60s for operations
    };

    cached.promise = mongoose
      .connect(MONGODB_URI, opts)
      .then((mongooseInstance) => {
        console.log("✅ MongoDB connected successfully");
        return mongooseInstance;
      })
      .catch((err) => {
        console.error("❌ MongoDB connection error:", err.message);
        cached.promise = null; // allow retry on next request
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export default dbConnect;


// import mongoose from "mongoose";

// const MONGODB_URI = "mongodb+srv://mundkemohil_db_user:Mundke%4022@cluster1.i6ems7x.mongodb.net/growmore";

// if (!MONGODB_URI) {
//   throw new Error("Please define the MONGODB_URI in your environment variables");
// }

// let cached = global._mongoose;

// if (!cached) {
//   cached = global._mongoose = { conn: null, promise: null };
// }

// async function dbConnect() {
//   if (cached.conn) return cached.conn;

//   if (!cached.promise) {
//     cached.promise = mongoose.connect(MONGODB_URI).then((mongoose) => mongoose);
//   }

//   cached.conn = await cached.promise;
//   return cached.conn;
// }

// export default dbConnect;
