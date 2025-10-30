const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ChuyenBaySchema = new Schema(
  {
    ma_chuyen_bay: { type: String, required: true, unique: true },
    hang_hang_khong: { type: String, required: true },
    san_bay_di: { type: String, required: true },
    san_bay_den: { type: String, required: true },
    chang_bay: { type: String, required: true },
    gio_cat_canh: { type: Date, required: true },
    gio_ha_canh: { type: Date, required: true },
  },
  { versionKey: false }
);

module.exports = mongoose.model("ChuyenBay", ChuyenBaySchema, "chuyenBay");
