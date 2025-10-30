const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const VeSchema = new Schema(
  {
    ma_ve: { type: String, required: true, unique: true },
    ma_ghe: { type: String, required: true },
    gia: { type: Number, required: true },
    trang_thai_ve: { type: String, required: true },
    ma_hanh_khach: { type: String, required: true },
  },
  { _id: false }
);

const LichSuSchema = new Schema(
  {
    ma_lich_su_dat_ve: { type: String, required: true, unique: true },
    ve: [VeSchema],
    totalPrice: { type: Number, required: true },
    phuong_thuc_thanh_toan: { type: String, required: true },
    ngay_dat_ve: { type: Date, required: true, default: Date.now },
  },
  { versionKey: false }
);

module.exports = mongoose.model("LichSu", LichSuSchema, "lichSu");
