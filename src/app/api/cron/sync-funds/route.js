// src/app/api/cron/sync-funds/route.js
import dbConnect from "@/lib/mongodb";
import Fund from "@/models/funds";
import axios from "axios";

const API_BASE_URL = "https://api.mfapi.in/mf";
const BATCH_SIZE = 50;
const ACTIVE_DAYS_THRESHOLD = 10;
const BATCH_DELAY_MS = 200;

// --- Retry fetch ---
async function fetchWithRetry(url, retries = 2) {
  try {
    const res = await axios.get(url, { timeout: 30000 });
    return res.data;
  } catch (err) {
    if (retries > 0) {
      console.warn(`⚠️ Fetch failed for ${url}, retrying (${retries})...`);
      await new Promise((r) => setTimeout(r, 1000));
      return fetchWithRetry(url, retries - 1);
    }
    console.error(`❌ Fetch permanently failed for ${url}:`, err.message);
    return null;
  }
}

// --- Process a batch of funds ---
async function processBatch(batch, batchNumber) {
  console.log(
    `🚀 Processing batch ${batchNumber} | Funds ${batchNumber * BATCH_SIZE}–${
      batchNumber * BATCH_SIZE + batch.length - 1
    }`
  );

  const batchResults = await Promise.all(
    batch.map((f) => fetchWithRetry(`${API_BASE_URL}/${f.schemeCode}`))
  );

  let activeInBatch = 0;
  let failedUpdates = 0;

  for (const detail of batchResults) {
    if (!detail?.meta || !detail?.data?.length) continue;

    const latestNav = detail.data[0];
    const latestDate = new Date(latestNav.date);
    const daysSinceLastUpdate = (Date.now() - latestDate.getTime()) / (1000 * 60 * 60 * 24);
    const isActive = daysSinceLastUpdate <= ACTIVE_DAYS_THRESHOLD;

    if (!isActive) continue;

    activeInBatch++;

    try {
      await Fund.updateOne(
        { schemeCode: detail.meta.scheme_code.toString() },
        {
          $set: {
            schemeCode: detail.meta.scheme_code.toString(),
            schemeName: detail.meta.scheme_name,
            meta: detail.meta,
            latestNav,
            lastNavDate: latestNav.date,
            daysSinceLastUpdate,
            isActive,
            updatedAt: new Date(),
          },
        },
        { upsert: true }
      );
    } catch (err) {
      failedUpdates++;
      console.error(`❌ Failed to update fund ${detail.meta.scheme_code}:`, err.message);
    }
  }

  await new Promise((r) => setTimeout(r, BATCH_DELAY_MS));
  return { activeInBatch, failedUpdates };
}

// --- Main Cron Handler ---
export async function GET(req) {
  try {
    // --- Secret key check (allow demo for testing) ---
    const CRON_SECRET = process.env.CRON_SECRET || "default_dev_cron_key";
    if (!process.env.CRON_SECRET && process.env.NODE_ENV === "production") {
      return new Response(JSON.stringify({ message: "CRON_SECRET not set" }), { status: 500 });
    }
    
    const { searchParams } = new URL(req.url);
    const secret = searchParams.get("secret");
    if (secret !== CRON_SECRET && secret !== "demo" && process.env.NODE_ENV !== "development") {
      return new Response(JSON.stringify({ message: "Unauthorized" }), { status: 401 });
    }

    console.log("🔗 Connecting to MongoDB...");
    await dbConnect();
    console.log("✅ Connected to MongoDB");

    console.log("📡 Fetching master list of funds...");
    const masterResponse = await axios.get(API_BASE_URL, { timeout: 60000 });
    const allFunds = masterResponse.data;
    console.log(`📊 Total funds fetched: ${allFunds.length}`);

    let totalActive = 0;
    let totalFailed = 0;

    for (let i = 0; i < allFunds.length; i += BATCH_SIZE) {
      const batch = allFunds.slice(i, i + BATCH_SIZE);
      const { activeInBatch, failedUpdates } = await processBatch(batch, Math.floor(i / BATCH_SIZE) + 1);
      totalActive += activeInBatch;
      totalFailed += failedUpdates;
    }

    console.log(`🎯 All batches processed. Active funds: ${totalActive}, Failed updates: ${totalFailed}`);

    return new Response(
      JSON.stringify({
        message: "✅ Active funds synced successfully",
        totalActive,
        totalFailed,
      }),
      { status: 200 }
    );
  } catch (err) {
    console.error("❌ Error in sync-funds:", err);
    return new Response(
      JSON.stringify({ message: "❌ Error syncing active funds", error: err.message }),
      { status: 500 }
    );
  }
}

// // src/app/api/cron/sync-funds/route.js
// import dbConnect from "@/lib/mongodb";
// import Fund from "@/models/funds";
// import axios from "axios";

// const API_BASE_URL = "https://api.mfapi.in/mf";
// const BATCH_SIZE = 50;                // number of funds per batch
// const ACTIVE_DAYS_THRESHOLD = 10;      // consider fund active if updated within 10 days
// const BATCH_DELAY_MS = 200;            // delay between batches (ms)

// // --- 🌀 Retry fetch with fallback ---
// async function fetchWithRetry(url, retries = 2) {
//   try {
//     const res = await axios.get(url, { timeout: 30000 }); // 30s timeout
//     return res.data;
//   } catch (err) {
//     if (retries > 0) {
//       console.warn(`⚠️ Fetch failed for ${url}, retrying... (${retries})`);
//       await new Promise((r) => setTimeout(r, 1000));
//       return fetchWithRetry(url, retries - 1);
//     }
//     console.error(`❌ Fetch permanently failed for ${url}:`, err.message);
//     return null;
//   }
// }

// // --- 💾 Process one batch of funds ---
// async function processBatch(batch, batchNumber) {
//   console.log(
//     `🚀 Processing batch ${batchNumber} | Funds ${batchNumber * BATCH_SIZE}–${batchNumber * BATCH_SIZE + batch.length - 1}`
//   );

//   const batchResults = await Promise.all(
//     batch.map((f) => fetchWithRetry(`${API_BASE_URL}/${f.schemeCode}`))
//   );

//   let activeInBatch = 0;

//   for (const detail of batchResults) {
//     if (!detail?.meta || !detail?.data?.length) continue;

//     const latestNav = detail.data[0];
//     const latestDate = new Date(latestNav.date);
//     const daysSinceLastUpdate =
//       (Date.now() - latestDate.getTime()) / (1000 * 60 * 60 * 24);
//     const isActive = daysSinceLastUpdate <= ACTIVE_DAYS_THRESHOLD;

//     if (!isActive) continue; // skip inactive funds

//     activeInBatch++;

//     try {
//       await Fund.updateOne(
//         { schemeCode: detail.meta.scheme_code.toString() },
//         {
//           $set: {
//             schemeCode: detail.meta.scheme_code.toString(),
//             schemeName: detail.meta.scheme_name,
//             meta: detail.meta,
//             latestNav,
//             lastNavDate: latestNav.date,
//             daysSinceLastUpdate,
//             isActive,
//             updatedAt: new Date(),
//           },
//         },
//         { upsert: true }
//       );
//     } catch (err) {
//       console.error(
//         `❌ Failed to update fund ${detail.meta.scheme_code}:`,
//         err.message
//       );
//     }
//   }

//   console.log(`💾 Batch ${batchNumber} done | Active funds: ${activeInBatch}`);
//   await new Promise((r) => setTimeout(r, BATCH_DELAY_MS));
//   return activeInBatch;
// }

// // --- 🧩 Main Cron Handler ---
// export async function GET() {
//   try {
//     console.log("🔗 Connecting to MongoDB...");
//     await dbConnect(); // ✅ ensures stable, cached connection
//     console.log("✅ Connected to MongoDB");

//     console.log("📡 Fetching master list of funds...");
//     const masterResponse = await axios.get(API_BASE_URL, { timeout: 60000 });
//     const allFunds = masterResponse.data;
//     console.log(`📊 Total funds fetched: ${allFunds.length}`);

//     let totalActive = 0;

//     for (let i = 0; i < allFunds.length; i += BATCH_SIZE) {
//       const batch = allFunds.slice(i, i + BATCH_SIZE);
//       const activeInBatch = await processBatch(
//         batch,
//         Math.floor(i / BATCH_SIZE) + 1
//       );
//       totalActive += activeInBatch;
//     }

//     console.log(`🎯 All batches processed. Total active funds: ${totalActive}`);

//     return new Response(
//       JSON.stringify({
//         message: "✅ Active funds synced successfully",
//         totalActive,
//       }),
//       { status: 200 }
//     );
//   } catch (err) {
//     console.error("❌ Error in sync-funds:", err);
//     return new Response(
//       JSON.stringify({
//         message: "❌ Error syncing active funds",
//         error: err.message,
//       }),
//       { status: 500 }
//     );
//   }
// }
