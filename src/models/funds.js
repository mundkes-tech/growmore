import mongoose from "mongoose";

const FundSchema = new mongoose.Schema({
  schemeCode: { type: String, unique: true },
  schemeName: String,
  meta: Object,
  data: Array,
  updatedAt: { type: Date, default: Date.now },
});

const Fund = mongoose.models.Fund || mongoose.model("Fund", FundSchema, "funds");
export default Fund;
