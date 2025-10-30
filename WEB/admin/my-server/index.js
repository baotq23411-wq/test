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
const bookingHistoryByUserRoutes = require("./routes/bookingHistory");
app.use("/api", bookingHistoryByUserRoutes);

app.listen(port, () => console.log("Server running on port " + port));
