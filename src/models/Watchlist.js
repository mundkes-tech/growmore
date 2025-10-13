import mongoose from "mongoose";

const WatchlistSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  schemeCode: { type: String, required: true },
  schemeName: String,
  fund_house: String,
  scheme_category: String,
  scheme_type: String,
  nav: String,
  date: String,
}, { timestamps: true });

// Make combination of userId + schemeCode unique to prevent duplicates
WatchlistSchema.index({ userId: 1, schemeCode: 1 }, { unique: true });

const Watchlist = mongoose.models.Watchlist || mongoose.model("Watchlist", WatchlistSchema);
export default Watchlist;
