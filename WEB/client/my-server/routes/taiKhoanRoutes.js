const express = require("express");
const router = express.Router();
const TaiKhoan = require("../models/TaiKhoan");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
require("dotenv").config();

// Đăng ký tài khoản
router.post("/register", async (req, res) => {
  try {
    const { ho_ten, email, so_dien_thoai, mat_khau } = req.body;

    let errors = {};

    // Kiểm tra xem email đã tồn tại hay chưa
    const emailExists = await TaiKhoan.findOne({ email });
    if (emailExists) {
      errors.email = "Email đã được sử dụng";
    }

    // Kiểm tra xem số điện thoại đã tồn tại hay chưa
    const phoneExists = await TaiKhoan.findOne({ so_dien_thoai });
    if (phoneExists) {
      errors.so_dien_thoai = "Số điện thoại đã được sử dụng";
    }

    // Nếu có lỗi, trả về lỗi với status 400
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ errors });
    }

    // Mã hóa mật khẩu
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(mat_khau, salt);

    const taiKhoan = new TaiKhoan({
      ho_ten,
      email,
      so_dien_thoai,
      mat_khau: hashedPassword,
    });

    const saveTaiKhoan = await taiKhoan.save();
    res.json({ message: "Đăng ký thành công!", taiKhoan: saveTaiKhoan });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Đăng nhập
router.post("/login", async (req, res) => {
  try {
    const { emailOrPhone, mat_khau } = req.body;

    // Tìm tài khoản dựa trên email hoặc số điện thoại
    const taiKhoan = await TaiKhoan.findOne({
      $or: [{ email: emailOrPhone }, { so_dien_thoai: emailOrPhone }],
    });

    // Trường hợp email/số điện thoại chưa được đăng ký
    if (!taiKhoan) {
      return res
        .status(400)
        .json({ message: "Email/Số điện thoại chưa đăng ký" });
    }

    // Kiểm tra mật khẩu
    const validPass = await bcrypt.compare(mat_khau, taiKhoan.mat_khau);
    // Trường hợp mật khẩu không chính xác
    if (!validPass) {
      return res.status(400).json({ message: "Sai mật khẩu" });
    }

    // Tạo JWT nếu đăng nhập thành công
    const token = jwt.sign(
      { id: taiKhoan._id, email: taiKhoan.email },
      process.env.SECRET_KEY, // Lấy từ biến môi trường
      { expiresIn: "1h" }
    );

    res.json({
      message: "Đăng nhập thành công!",
      token,
      taiKhoan: {
        uid: taiKhoan.UID,
        ho_ten: taiKhoan.ho_ten,
        email: taiKhoan.email,
        so_dien_thoai: taiKhoan.so_dien_thoai,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Endpoint lấy thông tin tài khoản theo UID (không trả về mật khẩu)
router.get("/account/info", async (req, res) => {
  try {
    const { UID } = req.query;
    if (!UID) {
      return res.json({ message: "Thiếu UID" });
    }
    // Tìm tài khoản theo UID và loại trừ trường mật khẩu
    const account = await TaiKhoan.findOne({ UID }, { mat_khau: 0 });
    if (!account) {
      return res.json({ message: "Tài khoản không tồn tại" });
    }
    res.json(account);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Endpoint xác thực mật khẩu hiện tại
router.post("/verify-password", async (req, res) => {
  try {
    const { UID, currentPassword } = req.body;
    if (!UID || !currentPassword) {
      return res
        .status(400)
        .json({ message: "Thiếu UID hoặc mật khẩu hiện tại" });
    }
    const taiKhoan = await TaiKhoan.findOne({ UID });
    if (!taiKhoan) {
      return res.status(404).json({ message: "Tài khoản không tồn tại" });
    }
    const valid = await bcrypt.compare(currentPassword, taiKhoan.mat_khau);
    if (!valid) {
      return res.status(400).json({ message: "Mật khẩu hiện tại không đúng" });
    }
    res.json({ message: "Mật khẩu đúng" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Endpoint cập nhật thông tin tài khoản
router.put("/account/update", async (req, res) => {
  try {
    const { UID, ho_ten, so_dien_thoai, newPassword } = req.body;
    if (!UID || !ho_ten || !so_dien_thoai) {
      return res.status(400).json({ message: "Thiếu thông tin cập nhật" });
    }
    // Kiểm tra số điện thoại mới không được trùng với các tài khoản khác
    const existing = await TaiKhoan.findOne({
      so_dien_thoai,
      UID: { $ne: UID },
    });
    if (existing) {
      return res.status(400).json({ message: "Số điện thoại đã được sử dụng" });
    }
    let updateObj = {
      ho_ten,
      so_dien_thoai,
    };
    if (newPassword) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(newPassword, salt);
      updateObj.mat_khau = hashedPassword;
    }
    const updatedAccount = await TaiKhoan.findOneAndUpdate({ UID }, updateObj, {
      new: true,
    });
    if (!updatedAccount) {
      return res.status(404).json({ message: "Tài khoản không tồn tại" });
    }
    res.json({ message: "Cập nhật thành công", taiKhoan: updatedAccount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// API cập nhật điểm thưởng cho tài khoản
router.put("/account/updatePoints", async (req, res) => {
  try {
    const { UID, diem_kha_dung, diem_tich_luy } = req.body;

    if (!UID) {
      return res.json({ message: "Thiếu UID" });
    }

    // Kiểm tra giá trị điểm nếu cần
    if (
      typeof diem_kha_dung !== "number" ||
      typeof diem_tich_luy !== "number"
    ) {
      return res.json({ message: "Điểm phải là số" });
    }

    // Cập nhật điểm thưởng cho tài khoản
    const updatedAccount = await TaiKhoan.findOneAndUpdate(
      { UID },
      { diem_kha_dung, diem_tich_luy },
      { new: true }
    );

    if (!updatedAccount) {
      return res.json({ message: "Tài khoản không tồn tại" });
    }

    return res.json({
      message: "Cập nhật điểm thành công",
      account: updatedAccount,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
