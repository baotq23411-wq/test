const express = require("express");
const router = express.Router();
const TaiKhoan = require("../models/TaiKhoan");
const LichSu = require("../models/LichSu");
const HanhKhach = require("../models/HanhKhach");
const GheNgoi = require("../models/GheNgoi");
const ChuyenBay = require("../models/ChuyenBay");

// API lấy lịch sử đặt vé theo tài khoản
router.get("/booking-history-by-user", async (req, res) => {
  try {
    const { UID } = req.query;
    if (!UID) {
      return res.status(400).json({ message: "Thiếu UID" });
    }
    const taiKhoan = await TaiKhoan.findOne({ UID });
    if (!taiKhoan) {
      return res.status(404).json({ message: "Tài khoản không tồn tại" });
    }
    const lichSuList = await LichSu.find({
      ma_lich_su_dat_ve: { $in: taiKhoan.ma_lich_su_dat_ve },
    });
    let result = [];
    for (const lichSu of lichSuList) {
      for (const ve of lichSu.ve) {
        const hanhKhach = await HanhKhach.findOne({
          ma_hanh_khach: ve.ma_hanh_khach,
        });
        const ghe = await GheNgoi.findOne({ ma_ghe: ve.ma_ghe });
        const chuyenBay = ghe
          ? await ChuyenBay.findOne({ ma_chuyen_bay: ghe.ma_chuyen_bay })
          : null;
        result.push({
          lichSu,
          hanhKhach,
          veDetail: { ...ve._doc, ghe, chuyenBay },
        });
      }
    }
    // Sắp xếp theo ngày đặt vé giảm dần
    result.sort((a, b) => {
      const dateA = new Date(a.lichSu.ngay_dat_ve);
      const dateB = new Date(b.lichSu.ngay_dat_ve);
      return dateB.getTime() - dateA.getTime();
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// API cập nhật trạng thái vé và cập nhật trạng thái ghế khi hoàn vé
router.put("/lichsu/update-ve", async (req, res) => {
  try {
    const { ma_lich_su_dat_ve, ma_ve, trang_thai_ve } = req.body;
    if (!ma_lich_su_dat_ve || !ma_ve) {
      return res.status(400).json({ message: "Thiếu thông tin cần thiết" });
    }
    // Cập nhật trạng thái vé trong collection LichSu
    const result = await LichSu.updateOne(
      { ma_lich_su_dat_ve },
      { $set: { "ve.$[elem].trang_thai_ve": trang_thai_ve } },
      { arrayFilters: [{ "elem.ma_ve": ma_ve }], new: true }
    );

    // Nếu vé đã hoàn, cập nhật trạng thái ghế trong GheNgoi thành "Trống"
    if (trang_thai_ve === "Đã hoàn") {
      // Lấy thông tin LichSu để tìm ma_ghe của vé có ma_ve tương ứng
      const lichSuDoc = await LichSu.findOne({ ma_lich_su_dat_ve });
      if (lichSuDoc) {
        const veItem = lichSuDoc.ve.find((item) => item.ma_ve === ma_ve);
        if (veItem && veItem.ma_ghe) {
          await GheNgoi.updateOne(
            { ma_ghe: veItem.ma_ghe },
            { $set: { trang_thai: "Trống" } }
          );
        }
      }
    }

    res.json({ message: "Cập nhật thành công", result });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
