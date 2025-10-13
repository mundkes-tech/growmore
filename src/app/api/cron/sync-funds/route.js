// src/app/api/cron/sync-funds/route.js
import dbConnect from "@/lib/mongodb";
import Fund from "@/models/funds";
import axios from "axios";

const API_BASE_URL = "https://api.mfapi.in/mf";
const BATCH_SIZE = 50;                // number of funds per batch
const ACTIVE_DAYS_THRESHOLD = 10;      // consider fund active if updated within 10 days
const BATCH_DELAY_MS = 200;            // delay between batches (ms)

// --- 🌀 Retry fetch with fallback ---
async function fetchWithRetry(url, retries = 2) {
  try {
    const res = await axios.get(url, { timeout: 30000 }); // 30s timeout
    return res.data;
  } catch (err) {
    if (retries > 0) {
      console.warn(`⚠️ Fetch failed for ${url}, retrying... (${retries})`);
      await new Promise((r) => setTimeout(r, 1000));
      return fetchWithRetry(url, retries - 1);
    }
    console.error(`❌ Fetch permanently failed for ${url}:`, err.message);
    return null;
  }
}

// --- 💾 Process one batch of funds ---
async function processBatch(batch, batchNumber) {
  console.log(
    `🚀 Processing batch ${batchNumber} | Funds ${batchNumber * BATCH_SIZE}–${batchNumber * BATCH_SIZE + batch.length - 1}`
  );

  const batchResults = await Promise.all(
    batch.map((f) => fetchWithRetry(`${API_BASE_URL}/${f.schemeCode}`))
  );

  let activeInBatch = 0;

  for (const detail of batchResults) {
    if (!detail?.meta || !detail?.data?.length) continue;

    const latestNav = detail.data[0];
    const latestDate = new Date(latestNav.date);
    const daysSinceLastUpdate =
      (Date.now() - latestDate.getTime()) / (1000 * 60 * 60 * 24);
    const isActive = daysSinceLastUpdate <= ACTIVE_DAYS_THRESHOLD;

    if (!isActive) continue; // skip inactive funds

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
      console.error(
        `❌ Failed to update fund ${detail.meta.scheme_code}:`,
        err.message
      );
    }
  }

  console.log(`💾 Batch ${batchNumber} done | Active funds: ${activeInBatch}`);
  await new Promise((r) => setTimeout(r, BATCH_DELAY_MS));
  return activeInBatch;
}

// --- 🧩 Main Cron Handler ---
export async function GET() {
  try {
    console.log("🔗 Connecting to MongoDB...");
    await dbConnect(); // ✅ ensures stable, cached connection
    console.log("✅ Connected to MongoDB");

    console.log("📡 Fetching master list of funds...");
    const masterResponse = await axios.get(API_BASE_URL, { timeout: 60000 });
    const allFunds = masterResponse.data;
    console.log(`📊 Total funds fetched: ${allFunds.length}`);

    let totalActive = 0;

    for (let i = 0; i < allFunds.length; i += BATCH_SIZE) {
      const batch = allFunds.slice(i, i + BATCH_SIZE);
      const activeInBatch = await processBatch(
        batch,
        Math.floor(i / BATCH_SIZE) + 1
      );
      totalActive += activeInBatch;
    }

    console.log(`🎯 All batches processed. Total active funds: ${totalActive}`);

    return new Response(
      JSON.stringify({
        message: "✅ Active funds synced successfully",
        totalActive,
      }),
      { status: 200 }
    );
  } catch (err) {
    console.error("❌ Error in sync-funds:", err);
    return new Response(
      JSON.stringify({
        message: "❌ Error syncing active funds",
        error: err.message,
      }),
      { status: 500 }
    );
  }
}







// import { NextResponse } from 'next/server';
// import Fund from "@/models/funds"; 
// import mongooseConnectionPromise from "@/lib/mongodb"; 
// import axios from 'axios';

// const API_BASE_URL = "https://api.mfapi.in/mf";

// export async function GET() {
    
//     await mongooseConnectionPromise; 
//     console.log("-> 💾 Database connection established.");

//     try {
//         // 1. Fetch the Master List
//         const masterResponse = await axios.get(API_BASE_URL);
//         const allFunds = masterResponse.data; 
//         const fundCodes = Object.keys(allFunds);
//         console.log(`-> 📡 Fetched master list. Total schemes found: ${fundCodes.length}`);
        
        
//         // 2. PARALLEL PROCESSING
//         const detailPromises = fundCodes.map(code => 
//             axios.get(`${API_BASE_URL}/${code}`)
//                 .then(res => res.data)
//                 .catch(error => { return { error: true, code, message: error.message }; }) 
//         );

//         // 3. Wait for ALL promises to complete
//         const results = await Promise.allSettled(detailPromises);
//         console.log(`-> 🚀 All ${results.length} detail promises settled. Starting filter...`);

//         const operations = [];

//         // 4. Filter, Map, and Prepare Upsert Operations
//         results.forEach((result, index) => {
            
//             // ... (inside the results.forEach loop)

//             if (result.status === 'fulfilled' && !result.value.error) {
//                 const detail = result.value;
                
//                 // === FINAL FILTER: Check if EITHER isinGrowth OR isinDivReinvestment is present and truthy ===
//                 // This is the most lenient and effective filter for the mfapi.in data structure.
//                 if (detail.isinGrowth || detail.isinDivReinvestment) {
                    
//                     // Log to confirm which fund passed
//                     console.log(`✅ PUSHED FUND PASSED FILTER: ${detail.schemeName} (${detail.schemeCode})`);
                    
//                     operations.push({
//                         updateOne: {
//                             filter: { schemeCode: detail.schemeCode.toString() },
//                             update: { 
//                                 $set: {
//                                     schemeCode: detail.schemeCode.toString(), 
//                                     schemeName: detail.schemeName,
//                                     updatedAt: new Date(),
//                                     // Use the fields; if one is null, the other will be used for identification.
//                                     isinGrowth: detail.isinGrowth || null, 
//                                     isinDivReinvestment: detail.isinDivReinvestment || null
//                                 }
//                             },
//                             upsert: true,
//                         },
//                     });
//                 }
//             }
//         });

//         console.log(`-> 📊 Filtering complete. Total active funds to sync: ${operations.length}`);

//         // 5. Database Upsert
//         if (operations.length > 0) {
//             const bulkResult = await Fund.bulkWrite(operations);
            
//             console.log(`-> 🚀 BulkWrite success! Inserted: ${bulkResult.upsertedCount}, Modified: ${bulkResult.modifiedCount}`);

//             return NextResponse.json({ 
//                 message: "Funds with ISIN Growth updated successfully", 
//                 syncedCount: operations.length,
//                 insertedCount: bulkResult.upsertedCount,
//                 modifiedCount: bulkResult.modifiedCount,
//             }, { status: 200 });

//         } else {
//             return NextResponse.json({ 
//                 message: "No funds with ISIN Growth found to synchronize.", 
//                 syncedCount: 0 
//             }, { status: 200 });
//         }

//     } catch (error) {
//         console.error("-> ❌ CRITICAL Fund Synchronization Error:", error);
        
//         return NextResponse.json({ 
//             error: "Failed to fetch and save funds", 
//             details: error.message 
//         }, { status: 500 });
//     }
// }