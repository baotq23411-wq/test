const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const GheNgoiSchema = new Schema(
  {
    ma_ghe: { type: String, required: true, unique: true },
    ma_chuyen_bay: { type: String, required: true },
    hang_ghe: { type: String, required: true },
    gia_ghe: { type: Number, required: true },
    trang_thai: { type: String, default: "Trống" },
  },
  { versionKey: false }
);

module.exports = mongoose.model("GheNgoi", GheNgoiSchema, "gheNgoi");
