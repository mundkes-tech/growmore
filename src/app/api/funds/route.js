import { NextResponse } from "next/server";
import connectDB from "../../../lib/mongodb";
import Fund from "../../../models/funds";

export async function GET() {
  try {
    await connectDB();

    // Fetch all active funds — no filter on data array
    const funds = await Fund.find({})
      .select("schemeCode schemeName meta data");

    console.log("✅ Fetched funds count:", funds.length);
    return NextResponse.json({ funds });
  } catch (error) {
    console.error("❌ Error fetching funds:", error);
    return NextResponse.json({ error: "Failed to fetch funds" }, { status: 500 });
  }
}
