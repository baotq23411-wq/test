const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const HanhKhachSchema = new Schema(
  {
    ma_hanh_khach: { type: String, required: true, unique: true },
    danh_xung: { type: String, required: true },
    ho_hanh_khach: { type: String, required: true },
    ten_hanh_khach: { type: String, required: true },
    ngay_sinh: { type: Date, required: true },
    so_dien_thoai: { type: String, default: "" },
    quoc_tich: { type: String, required: true },
    gioi_tinh: { type: String, required: true },
  },
  { versionKey: false }
);

module.exports = mongoose.model("HanhKhach", HanhKhachSchema, "hanhKhach");
