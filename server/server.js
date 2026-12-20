const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Foodora Backend ishlayapti!");
});

// Buyurtma yaratish
app.post("/api/donations", (req, res) => {
    const { amount, method } = req.body;

    if (!Number.isInteger(amount) || amount < 1000 || amount > 10000000) {
        return res.status(400).json({
            error: "Noto‘g‘ri summa"
        });
    }

    if (!["click", "payme"].includes(method)) {
        return res.status(400).json({
            error: "To‘lov usuli noto‘g‘ri"
        });
    }

    const orderId = "FD-" + Date.now();

    res.status(201).json({
        success: true,
        orderId,
        amount,
        method,
        status: "pending"
    });
});

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running: http://localhost:${PORT}`);
});