import mongoose from "mongoose";

const FundSchema = new mongoose.Schema({
  schemeCode: { type: String, unique: true, required: true, trim: true, uppercase: true },
  schemeName: { type: String, trim: true },
  fund_house: String,
  scheme_category: String,
  scheme_type: String,
  nav: String,
  date: String,
  meta: mongoose.Schema.Types.Mixed,
  data: mongoose.Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Indexes for faster queries (schemeCode already indexed by unique: true)
FundSchema.index({ schemeName: 1 });
FundSchema.index({ scheme_category: 1 });

const Fund = mongoose.models.Fund || mongoose.model("Fund", FundSchema, "funds");
export default Fund;

