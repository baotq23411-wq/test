const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const { v4: uuidv4 } = require("uuid");

const TaiKhoanSchema = new Schema(
  {
    UID: { type: String, required: true, unique: true, default: uuidv4 },
    ma_hanh_khach: { type: Array, default: [] },
    ma_lich_su_dat_ve: { type: Array, default: [] },
    ho_ten: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    so_dien_thoai: { type: String, required: true, unique: true },
    mat_khau: { type: String, required: true },
    diem_tich_luy: { type: Number, default: 0 },
    diem_kha_dung: { type: Number, default: 0 },
  },
  { versionKey: false }
);

module.exports = mongoose.model("TaiKhoan", TaiKhoanSchema, "taiKhoan");
