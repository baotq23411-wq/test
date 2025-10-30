const express = require("express");
const router = express.Router();
const LichSu = require("../models/LichSu");
const HanhKhach = require("../models/HanhKhach");
const GheNgoi = require("../models/GheNgoi");
const ChuyenBay = require("../models/ChuyenBay");

// API lấy toàn bộ lịch sử đặt vé
router.get("/booking-history-all", async (req, res) => {
  try {
    // Truy vấn toàn bộ document trong collection LichSu
    const lichSuList = await LichSu.find({});
    let result = [];

    // Lặp qua từng lịch sử đặt vé và xử lý thông tin vé
    for (const lichSu of lichSuList) {
      // Với mỗi lịch sử, lặp qua từng vé
      for (const ve of lichSu.ve) {
        // Lấy thông tin hành khách dựa vào mã hành khách trong vé
        const hanhKhach = await HanhKhach.findOne({
          ma_hanh_khach: ve.ma_hanh_khach,
        });
        // Lấy thông tin ghế dựa vào mã ghế trong vé
        const ghe = await GheNgoi.findOne({ ma_ghe: ve.ma_ghe });
        // Nếu có thông tin ghế thì lấy thông tin chuyến bay tương ứng
        const chuyenBay = ghe
          ? await ChuyenBay.findOne({ ma_chuyen_bay: ghe.ma_chuyen_bay })
          : null;

        // Đẩy dữ liệu đã xử lý vào mảng kết quả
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

module.exports = router;
