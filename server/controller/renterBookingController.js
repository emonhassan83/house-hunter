const House = require("../models/ownerHouseModel");
const BookingHouse = require("../models/renterBookingModel");
const asyncHandler = require("express-async-handler");

//* POST /api/house-renter/book-house/:houseId
const bookHouse = asyncHandler(async (req, res) => {
  const { houseId } = req.params;
  const user = req.user;

  //* Booking house only renter
  if (user.role !== "renter") {
    res.status(403);
    throw new Error("Only renters can book a house!");
  }

  // Check the total number of houses already booked by the user
  const totalBookedHouses = await BookingHouse.countDocuments({
    email: user.email,
  });

  // Check if the user has already booked the maximum allowed houses
  if (totalBookedHouses >= 2) {
    res.status(400);
    throw new Error("You can only book a maximum of two houses.");
  }

  // Validate if the house exists
  const house = await House.findById(houseId);

  // If the house does not exist
  if (!house) {
    res.status(404);
    throw new Error("House not found!");
  }

  // If the house is already booked
  if (house.isBooked) {
    res.status(400);
    throw new Error("This house is already booked!");
  }

  // Set the house as booked
  house.isBooked = true;
  await house.save();

  // Create a new booking
  const newBooking = new BookingHouse({
    name: req.body.name || user.name,
    email: user.email,
    phoneNumber: req.body.phoneNumber || user.phoneNumber,
    bookedHouses: [houseId],
  });

  // Save the new booking to the database
  await newBooking.save();

  res.status(201).json({
    success: true,
    message: "House booked successfully!",
    data: newBooking,
  });
});

//* GET /api/house-renter/bookings
const getBookedHouses = asyncHandler(async (req, res) => {
  const user = req.user;
  const bookingHouses = await BookingHouse.find({ email: user.email }).populate(
    "bookedHouses"
  );

  res.json({
    success: true,
    message: "Booked houses retrieved successfully!",
    data: bookingHouses,
  });
});

//* GET /api/house-renter/bookings/:bookingId
const getABookedHouse = asyncHandler(async (req, res) => {
  const { bookingId } = req.params;
  const user = req.user;

  const booking = await BookingHouse.findById(bookingId).populate("bookedHouses");

  if (!booking) {
    res.status(404);
    throw new Error("Booking not found!");
  }

  if (booking.email !== user.email) {
    res.status(403);
    throw new Error("Unauthorized to view this booking!");
  }

  res.json({
    success: true,
    message: "Booked house retrieved successfully!",
    data: booking,
  });
});

//* DELETE /api/house-renter/cancel-booking/:bookingId
const cancelBooking = asyncHandler(async (req, res) => {
  const { bookingId } = req.params;
  const user = req.user;

  // Booking cancellation only for renters
  if (user.role !== "renter") {
    res.status(403);
    throw new Error("Booking cancellation only for renters!");
  }

  // Find the booking by ID
  const booking = await BookingHouse.findById(bookingId);

  // If the booking does not exist
  if (!booking) {
    res.status(404);
    throw new Error("Booking not found!");
  }

  // Verify ownership
  if (booking.email !== user.email) {
    res.status(403);
    throw new Error("Unauthorized: You can only cancel your own bookings!");
  }

  // Find the associated house and update its status
  if (booking.bookedHouses && booking.bookedHouses.length > 0) {
    const house = await House.findById(booking.bookedHouses[0]);
    if (house) {
      house.isBooked = false;
      await house.save();
    }
  }

  // Delete the booking
  await BookingHouse.findByIdAndDelete(bookingId);

  res.json({
    success: true,
    message: "Booking canceled successfully",
  });
});

module.exports = {
  bookHouse,
  getBookedHouses,
  getABookedHouse,
  cancelBooking,
};
