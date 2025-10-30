const express = require("express");
const router = express.Router();
const ChuyenBay = require("../models/ChuyenBay");
const GheNgoi = require("../models/GheNgoi");

router.get("/flights", async (req, res) => {
  try {
    const { departure, arrival, departureDate, seatClass } = req.query;
    if (!departure || !arrival || !departureDate || !seatClass) {
      return res.status(400).json({ message: "Thiếu thông tin tìm kiếm" });
    }

    // Tìm các chuyến bay có sân bay đi và đến khớp
    const flights = await ChuyenBay.find({
      san_bay_di: departure,
      san_bay_den: arrival,
    });

    // Lọc theo ngày khởi hành: so sánh phần yyyy-mm-dd của gio_cat_canh
    const targetDate = new Date(departureDate).toISOString().split("T")[0];
    const matchingFlights = flights.filter((flight) => {
      const flightDate = new Date(flight.gio_cat_canh)
        .toISOString()
        .split("T")[0];
      return flightDate === targetDate;
    });

    // Với mỗi chuyến bay phù hợp, đếm số ghế trống theo hạng ghế (seatClass)
    const results = [];
    for (const flight of matchingFlights) {
      const availableSeats = await GheNgoi.countDocuments({
        ma_chuyen_bay: flight.ma_chuyen_bay,
        hang_ghe: seatClass,
        trang_thai: "Trống",
      });
      if (availableSeats > 0) {
        results.push({
          ...flight.toObject(),
          gia_ghe: (
            await GheNgoi.findOne({
              ma_chuyen_bay: flight.ma_chuyen_bay,
              hang_ghe: seatClass,
              trang_thai: "Trống",
            })
          ).gia_ghe,
          availableSeats: availableSeats,
        });
      }
    }

    if (results.length === 0) {
      return res.status(200).json({ message: "Không có chuyến bay phù hợp" });
    }

    res.json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
