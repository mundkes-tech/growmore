// src/app/api/watchlist/route.js
import dbConnect from "@/lib/mongodb";
import Watchlist from "@/models/Watchlist";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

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
  try {
    await dbConnect();
    const userId = await getUserIdFromReq(req);
    const items = await Watchlist.find({ userId });
    return NextResponse.json({ watchlist: items });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Failed to fetch watchlist" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await dbConnect();
    const userId = await getUserIdFromReq(req);
    const fund = await req.json();

    const exists = await Watchlist.findOne({ userId, schemeCode: fund.schemeCode });

    if (exists) {
      // Remove from watchlist
      await Watchlist.deleteOne({ userId, schemeCode: fund.schemeCode });
    } else {
      // Add to watchlist
      await Watchlist.create({ userId, ...fund });
    }

    const updatedList = await Watchlist.find({ userId });
    return NextResponse.json({ watchlist: updatedList });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to update watchlist" }, { status: 500 });
  }
}
