const express = require("express");
const router = express.Router();

const HanhKhach = require("../models/HanhKhach");
const TaiKhoan = require("../models/TaiKhoan");

router.post("/hanhKhach/save", async (req, res) => {
  try {
    // Lấy thông tin hành khách và UID của tài khoản từ body
    let {
      danh_xung,
      ho_hanh_khach,
      ten_hanh_khach,
      ngay_sinh,
      so_dien_thoai,
      quoc_tich,
      UID,
    } = req.body;
    if (
      !danh_xung ||
      !ho_hanh_khach ||
      !ten_hanh_khach ||
      !ngay_sinh ||
      !quoc_tich ||
      !UID
    ) {
      return res.status(400).json({ message: "Thiếu thông tin hành khách!" });
    }

    // Sử dụng danh xưng để xác định giới tính:
    // Ví dụ: "Mr." => Nam, "Mrs." và "Ms." => Nữ
    const gioi_tinh = danh_xung === "Mr" ? "Nam" : "Nữ";

    // Tìm hành khách có mã cao nhất hiện có để tạo mã mới
    const passengers = await HanhKhach.find({});
    let maxNum = 0;
    passengers.forEach((p) => {
      const num = parseInt(p.ma_hanh_khach.replace("HK", "")) || 0;
      if (num > maxNum) maxNum = num;
    });
    const newNumber = maxNum + 1;
    const newMaHanhKhach = "HK" + newNumber;

    // Tạo đối tượng hành khách mới với các thông tin đã chuyển đổi
    const newPassenger = new HanhKhach({
      ma_hanh_khach: newMaHanhKhach,
      danh_xung,
      ho_hanh_khach,
      ten_hanh_khach,
      ngay_sinh,
      so_dien_thoai: so_dien_thoai || "",
      quoc_tich,
      gioi_tinh,
    });
    const savedPassenger = await newPassenger.save();

    // Cập nhật tài khoản: thêm mã hành khách mới vào mảng ma_hanh_khach của tài khoản
    const updatedAccount = await TaiKhoan.findOneAndUpdate(
      { UID },
      { $push: { ma_hanh_khach: newMaHanhKhach } },
      { new: true }
    );

    return res.json({
      message: "Lưu thông tin hành khách thành công!",
      hanhKhach: savedPassenger,
      taiKhoan: updatedAccount,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// API thêm hành khách mới
router.post("/hanhkhach/add", async (req, res) => {
  try {
    const {
      danh_xung,
      ho_hanh_khach,
      ten_hanh_khach,
      so_dien_thoai,
      quoc_tich,
      ngay_sinh,
      UID,
    } = req.body;
    if (!UID) {
      return res.status(400).json({ message: "Thiếu UID của tài khoản" });
    }

    // Xác định giới tính dựa trên danh xưng
    let gioi_tinh;
    if (danh_xung === "Mr") {
      gioi_tinh = "Nam";
    } else if (danh_xung === "Mrs" || danh_xung === "Ms") {
      gioi_tinh = "Nữ";
    } else {
      gioi_tinh = "";
    }

    // Tìm tất cả hành khách để tính số thứ tự cao nhất
    const passengers = await HanhKhach.find({});
    let maxNum = 0;
    passengers.forEach((p) => {
      const num = parseInt(p.ma_hanh_khach.replace("HK", "")) || 0;
      if (num > maxNum) maxNum = num;
    });
    const newNumber = maxNum + 1;
    const newMaHanhKhach = "HK" + newNumber;

    // Tạo hành khách mới
    const newPassenger = new HanhKhach({
      ma_hanh_khach: newMaHanhKhach,
      danh_xung,
      ho_hanh_khach,
      ten_hanh_khach,
      ngay_sinh,
      so_dien_thoai,
      quoc_tich,
      gioi_tinh,
    });
    await newPassenger.save();

    // Cập nhật tài khoản: thêm mã hành khách mới vào mảng ma_hanh_khach
    await TaiKhoan.updateOne(
      { UID },
      { $push: { ma_hanh_khach: newMaHanhKhach } }
    );

    res.json(newPassenger);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// API cập nhật thông tin hành khách (sử dụng PUT)
router.put("/hanhkhach/update/:ma_hanh_khach", async (req, res) => {
  try {
    const { ma_hanh_khach } = req.params;
    const {
      danh_xung,
      ho_hanh_khach,
      ten_hanh_khach,
      so_dien_thoai,
      quoc_tich,
      ngay_sinh,
    } = req.body;

    // Chuyển đổi danh xưng thành giới tính
    let gioi_tinh;
    if (danh_xung === "Mr") {
      gioi_tinh = "Nam";
    } else if (danh_xung === "Mrs" || danh_xung === "Ms") {
      gioi_tinh = "Nữ";
    } else {
      gioi_tinh = "";
    }

    const updateData = {
      danh_xung,
      ho_hanh_khach,
      ten_hanh_khach,
      so_dien_thoai,
      quoc_tich,
      ngay_sinh,
      gioi_tinh,
    };

    const updatedPassenger = await HanhKhach.findOneAndUpdate(
      { ma_hanh_khach },
      updateData,
      { new: true }
    );
    if (!updatedPassenger) {
      return res.status(404).json({ message: "Không tìm thấy hành khách" });
    }
    res.json(updatedPassenger);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// API gỡ bỏ hành khách khỏi tài khoản (không xóa document từ collection HanhKhach)
router.delete("/hanhkhach/remove/:ma_hanh_khach", async (req, res) => {
  try {
    const { ma_hanh_khach } = req.params;
    const { UID } = req.query;
    if (!UID) {
      return res.status(400).json({ message: "Thiếu UID" });
    }

    // Cập nhật tài khoản: loại bỏ ma_hanh_khach khỏi mảng, không xóa document hành khách
    await TaiKhoan.updateOne(
      { UID },
      { $pull: { ma_hanh_khach: ma_hanh_khach } }
    );
    res.json({ message: "Hành khách đã được gỡ bỏ khỏi tài khoản" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// API lấy danh sách hành khách theo UID của tài khoản
router.get("/passengers", async (req, res) => {
  try {
    const { UID } = req.query;
    if (!UID) {
      return res.json({ message: "Thiếu UID" });
    }
    const taiKhoan = await TaiKhoan.findOne({ UID });
    if (!taiKhoan) {
      return res.json({ message: "Tài khoản không tồn tại" });
    }
    const maHanhKhachArr = taiKhoan.ma_hanh_khach;
    const passengers = await HanhKhach.find({
      ma_hanh_khach: { $in: maHanhKhachArr },
    });
    res.json(passengers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
