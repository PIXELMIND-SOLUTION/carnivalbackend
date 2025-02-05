const cron = require("node-cron");
const { DateTime } = require("luxon");
const bookingModel = require("../../model/booking");

const cancelPendingBookings = async () => {
  try {
    const currentDateTime = DateTime.now()
      .setZone("Asia/Kolkata")
      .toISO({ includeOffset: true });
    // Get the date 15 minutes ago in the desired format

    const pendingBookings = await bookingModel.find({
      status: "pending",
      transactionStatus: "pending",
      expiryDateTime: {
        $lt: currentDateTime, // Use ISO string for comparison
      }, // 15 minutes ago
    });
    console.log(
      "pendingBookings--------------------------+++",
      pendingBookings
    );
    if (pendingBookings.length > 0) {
      for (const booking of pendingBookings) {
        // Update the booking status to cancelled
        await bookingModel.findOneAndUpdate(
          { _id: booking._id },
          { $set: { status: "cancelled" } },
          { new: true }
        );
      }
      console.log(`${pendingBookings.length} pending bookings cancelled.`);
    }
  } catch (err) {
    console.error("Error cancelling pending bookings:", err);
  }
};
// Schedule the cron job to run every 5 minutes

cron.schedule("* * * * *", async () => {
  console.log("Running cron job to cancel pending bookings...");
  try {
    const currentDateTime = DateTime.now()
      .setZone("Asia/Kolkata")
      .toISO({ includeOffset: true });
    // Get the date 15 minutes ago in the desired format

    const pendingBookings = await bookingModel.find({
      status: "pending",
      transactionStatus: "pending",
      expiryDateTime: {
        $lt: currentDateTime, // Use ISO string for comparison
      }, // 15 minutes ago
    });
    console.log(
      "pendingBookings--------------------------+++",
      pendingBookings
    );
    if (pendingBookings.length > 0) {
      for (const booking of pendingBookings) {
        // Update the booking status to cancelled
        await bookingModel.findOneAndUpdate(
          { _id: booking._id },
          { $set: { status: "cancelled" } },
          { new: true }
        );
      }
      console.log(`${pendingBookings.length} pending bookings cancelled.`);
    }
  } catch (err) {
    console.error("Error cancelling pending bookings:", err);
  }
  //cancelPendingBookings();
});

