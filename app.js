/** @format */

// ========== GOOGLE DNS FIX (SABSE PEHLE) ==========
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);   // Force Google DNS

const express = require("express");
const app = express();
const cors = require("cors");
const path = require("path");
const multer = require("multer");
const cron = require("node-cron");
// const moment = require("moment");
const upload = multer();
const bookings = require("./model/booking");
const axios = require("axios");
const mongoose = require("mongoose");
require("dotenv").config();
//middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// defining folder for uploading the files/images/documents
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/views", express.static(path.join(__dirname, "views")));

// main admin api
const mainRoute = require("./routers/mainRoutes");
app.use("/v1/carnivalApi", mainRoute);

//test api
app.get("/", (req, res) => {
  res
    .status(200)
    .send(
      `<center><h1>💲📖🎬🖊 Welcome to the Carnival castle 🎥 new💲</h1></center>`
    );
});
// console.log(process.env.MONGODB_CONNECTION_LIVE);

//connecting to database
mongoose.set("strictQuery", true);
mongoose
  .connect(
    // process.env.MONGODB_CONNECTION_LIVE,
    process.env.MONGODB_CONNECTION_ATLAS
  )
  .then(() => {
    console.log("The database was successfully connected.");
  })
  .catch(() => {
    console.log("Sorry, the database was not found!");
  });

//whats app integration

async function checkAndSendPendingTransactions() {
  try {
    // Fetch bookings that are not processed
    const book = await bookings
      .find({
        $or: [
          { status: "cancelled" },
          { status: "booking-confirmed" },
          { status: "pending" },
        ],
        isProcessed: false,
      })
      .sort({ logModifiedDate: -1 })
      .limit(10);

    console.log("Pending bookings:", book);

    if (book.length > 0) {
      for (const booking of book) {
        // Mark the booking as processed immediately
        await bookings.updateOne(
          { _id: booking._id },
          { $set: { isProcessed: true } }
        );

        console.log("Marked booking as processed:", booking._id);
        const delay =
        booking.status === "booking-confirmed" ? 0 : 15 * 60 * 1000; 

        // Schedule the posting logic after a 10-minute delay
        setTimeout(async () => {
          const actionText =
            booking.status === "cancelled" || booking.status === "pending"
              ? "Lead Status: pending"
              : "Lead Status: booked";

          const data = {
            fields: {
              name: booking.userName,
              phone: booking.userPhone,
              email: booking.userEmail,
              VisitDate: booking.date,
              people: Math.round(15 * Math.random()),
              Theatre: booking.theatreName,
              time: booking.time,
              persons: booking.noOfPersons,
              total: `${booking.totalPrice}`,
              paid: booking.advancePayment,
              remainingAmount: booking.totalPrice - booking.advancePayment,
              addons: booking.products
                .map((product) => product.name)
                .join(", "),
              bookingType: booking.type,
            },
            actions: [
              {
                type: "SYSTEM_NOTE",
                text: actionText,
              },
            ],
          };

          const enterpriseId = "66364a0cf0c6166389e7b1ae";
          const teleToken =
            "29ab658a-d6a4-4f79-9a4b-b0d200e0ae561735841128712:59cdf482-e002-4bbd-a0d5-2e25b833e9c4";

          const myHeaders = {
            Authorization: `Bearer ${teleToken}`,
            "Content-Type": "application/json",
          };

          try {
            const config = {
              method: "post",
              maxBodyLength: Infinity,
              url: `https://api.telecrm.in/enterprise/${enterpriseId}/autoupdatelead`,
              headers: myHeaders,
              data: data,
            };

            const response = await axios(config);
            console.log(
              "Data sent successfully for booking:",
              booking._id,
              response.data
            );
          } catch (error) {
            console.error(
              "Error sending data to the API for booking:",
              booking._id,
              error
            );
          }
        },delay); 
      }
    } else {
      console.log("No cancelled transactions found.");
    }
  } catch (error) {
    console.error("Error fetching cancelled transactions:", error);
  }
}

// Schedule the function to run every 3 minutes
cron.schedule("0 */3 * * * *", () => {
  console.log("Running scheduled task");
  checkAndSendPendingTransactions();
});





// app.js main listner
app.listen(process.env.PORT, () => {
console.log(`The server is running on http://localhost:${process.env.PORT}`);
});
