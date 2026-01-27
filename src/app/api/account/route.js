// src/app/api/account/route.js
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import Watchlist from "@/models/Watchlist";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || process.env.NEXT_PUBLIC_JWT_SECRET || "dev_fallback_jwt";
if (!process.env.JWT_SECRET && process.env.NODE_ENV === "production") {
  console.warn("[WARN] JWT_SECRET is not set; using dev fallback. Set JWT_SECRET in production env.");
}

async function getUserIdFromReq(req) {
  const token = req.cookies.get("token")?.value;
  if (!token) throw new Error("Not authenticated");

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded.id;
  } catch {
    throw new Error("Invalid token");
  }
}

export async function GET(req) {
  await dbConnect();

  try {
    const userId = await getUserIdFromReq(req);

    // Fetch user info
    const user = await User.findById(userId).select("-password");
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Fetch watchlist for this user
    const watchlist = await Watchlist.find({ userId }).sort({ createdAt: -1 });

    return NextResponse.json({ user, watchlist });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: err.message || "Something went wrong" }, { status: 500 });
  }
}
