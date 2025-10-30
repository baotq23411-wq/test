const express = require("express");
const app = express();
const port = 3000;

app.use(express.json());

const cors = require("cors");
app.use(cors());

// Kết nối CSDL
const db = require("./config/db");
db.connect();

// Route
const taiKhoanRoutes = require("./routes/taiKhoanRoutes");
app.use("/api", taiKhoanRoutes);

const bookingHistoryByUserRoutes = require("./routes/bookingHistoryByUser");
app.use("/api", bookingHistoryByUserRoutes);

const hanhKhachRoutes = require("./routes/hanhKhachRoutes");
app.use("/api", hanhKhachRoutes);

const flightRoutes = require("./routes/flightRoutes");
app.use("/api", flightRoutes);

const bookingRouter = require("./routes/booking");
app.use("/api", bookingRouter);

app.listen(port, () => console.log("Server running on port " + port));
