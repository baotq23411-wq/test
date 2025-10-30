const express = require("express");
const router = express.Router();
const LichSu = require("../models/LichSu");
const GheNgoi = require("../models/GheNgoi");
const HanhKhach = require("../models/HanhKhach");
const TaiKhoan = require("../models/TaiKhoan"); // Giả sử bạn đã import model TaiKhoan

// API lưu booking
router.post("/booking/save", async (req, res) => {
  try {
    const {
      passengerData,
      flight,
      seatClass,
      totalPrice,
      phuong_thuc_thanh_toan,
      UID,
    } = req.body;

    // Tính mã lịch sử mới
    const lastBooking = await LichSu.find({});
    let maxNumBooking = 0;
    lastBooking.forEach((p) => {
      const num = parseInt(p.ma_lich_su_dat_ve.replace("LS", "")) || 0;
      if (num > maxNumBooking) maxNumBooking = num;
    });
    const bookingNumber = maxNumBooking + 1;
    const maLichSu = `LS${bookingNumber}`;

    // Gộp hành khách từ adults và children (em bé không có dữ liệu)
    const allPassengersData = [];
    if (passengerData.adults) {
      allPassengersData.push(...passengerData.adults);
    }
    if (passengerData.children) {
      allPassengersData.push(...passengerData.children);
    }

    /// Tạo mới các hành khách trong collection HanhKhach
    // Lấy tất cả hành khách hiện có để tính số thứ tự cao nhất
    const passengers = await HanhKhach.find({});
    let maxNum = 0;
    passengers.forEach((p) => {
      const num = parseInt(p.ma_hanh_khach.replace("HK", "")) || 0;
      if (num > maxNum) maxNum = num;
    });
    let passengerNumber = maxNum + 1;

    // Mảng lưu các mã hành khách mới
    const newPassengerIds = [];
    for (const passenger of allPassengersData) {
      const newMaHanhKhach = `HK${passengerNumber}`;
      passengerNumber++;
      // Chuyển đổi danh_xung thành giới tính ("Mr" là Nam, "Mrs" hoặc "Ms" là Nữ)
      const gioi_tinh = passenger.danh_xung === "Mr" ? "Nam" : "Nữ";
      const newPassenger = new HanhKhach({
        ma_hanh_khach: newMaHanhKhach,
        danh_xung: passenger.danh_xung,
        ho_hanh_khach: passenger.ho,
        ten_hanh_khach: passenger.ten,
        ngay_sinh: passenger.birthDate,
        so_dien_thoai: passenger.phone || "",
        quoc_tich: passenger.quoc_tich,
        gioi_tinh: gioi_tinh,
      });
      const savedPassenger = await newPassenger.save();
      newPassengerIds.push(savedPassenger.ma_hanh_khach);
    }

    // Tạo vé cho từng hành khách và cập nhật ghế
    const veArray = [];
    for (let i = 0; i < newPassengerIds.length; i++) {
      // Lấy hành khách tương ứng
      const passenger = allPassengersData[i];
      // Tìm ghế đầu tiên thỏa mãn:
      // - ma_chuyen_bay === flight.flightId
      // - hang_ghe === seatClass
      // - trang_thai === "Trống"
      const availableSeat = await GheNgoi.findOne({
        ma_chuyen_bay: flight.flightId,
        hang_ghe: seatClass,
        trang_thai: "Trống",
      });
      if (!availableSeat) {
        return res.status(400).json({ message: "Ghế không đủ cho hành khách" });
      }
      // Tạo mã vé mới (ví dụ: "VE" + random)
      const newMaVe = `VE${Math.floor(Math.random() * 1000000)}`;
      // Xác định giá vé: nếu hành khách là trẻ em (tính theo tuổi)
      let giaVe = flight.gia_ghe;
      if (
        passenger.hasOwnProperty("birthDate") &&
        passengerData.children &&
        i >= passengerData.adults.length
      ) {
        giaVe = flight.gia_ghe * 0.9;
      }
      veArray.push({
        ma_ve: newMaVe,
        ma_ghe: availableSeat.ma_ghe,
        gia: giaVe,
        trang_thai_ve: "Đã thanh toán",
        ma_hanh_khach: newPassengerIds[i],
      });
      // Cập nhật trạng thái ghế
      availableSeat.trang_thai = "Đã đặt";
      await availableSeat.save();
    }

    // Tạo đối tượng lịch sử đặt vé
    const newBooking = new LichSu({
      ma_lich_su_dat_ve: maLichSu,
      ve: veArray,
      totalPrice: totalPrice,
      phuong_thuc_thanh_toan: phuong_thuc_thanh_toan,
      ngay_dat_ve: new Date(),
    });
    await newBooking.save();

    // Nếu người dùng đang đăng nhập, cập nhật tài khoản (TaiKhoan) để thêm mã lịch sử vào mảng đặt vé
    if (UID) {
      await TaiKhoan.findOneAndUpdate(
        { UID: UID },
        { $push: { ma_lich_su_dat_ve: maLichSu } },
        { new: true }
      );
    }

    return res.json({
      message: "Đặt vé thành công!",
      lichSu: newBooking,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
