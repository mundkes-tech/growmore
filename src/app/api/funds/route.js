import { NextResponse } from "next/server";
import connectDB from "../../../lib/mongodb";
import Fund from "../../../models/funds";

export async function GET(request) {
  try {
    await connectDB();

    // Parse pagination parameters from query string
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "50")));
    const skip = (page - 1) * limit;

    // Get total count for pagination info
    const totalCount = await Fund.countDocuments({});

    // Fetch paginated funds from MongoDB
    const funds = await Fund.find({})
      .sort({ schemeName: 1 })
      .skip(skip)
      .limit(limit)
      .lean();

    console.log(`✅ Fetched funds - Page: ${page}, Limit: ${limit}, Total: ${totalCount}, Returned: ${funds.length}`);

    if (funds.length === 0 && page === 1) {
      return NextResponse.json({ 
        funds: [], 
        count: 0,
        pagination: { page, limit, totalCount, totalPages: 0 },
        message: "No funds found in database. Please ensure data is seeded."
      });
    }

    return NextResponse.json({ 
      funds, 
      count: funds.length,
      pagination: { 
        page, 
        limit, 
        totalCount, 
        totalPages: Math.ceil(totalCount / limit),
        hasMore: skip + limit < totalCount
      }
    });
  } catch (error) {
    console.error("❌ Error fetching funds:", error);
    return NextResponse.json({ 
      error: "Failed to fetch funds", 
      details: error.message 
    }, { status: 500 });
  }
}

