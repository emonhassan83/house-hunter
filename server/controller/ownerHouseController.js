const House = require("../models/ownerHouseModel");
const User = require("../models/userModel");
const asyncHandler = require("express-async-handler");

//* GET /api/house-owner/all-owner-houses
const getAllOwnerHouses = asyncHandler(async (req, res) => {
  const houses = await House.find().populate("owner", "name email phoneNumber");
  res.json({
    success: true,
    message: "All owner houses retrieved successfully!",
    data: houses,
  });
});

//* GET /api/house-owner/houses
const getHousesByOwner = asyncHandler(async (req, res) => {
  const ownerId = req.user._id;

  const houses = await House.find({ owner: ownerId });
  res.json({
    success: true,
    message: "Houses retrieved successfully!",
    data: houses,
  });
});

//* GET /api/house-owner/house/:id
const getAHouseByOwner = asyncHandler(async (req, res) => {
  const ownerId = req.user._id;
  const roomId = req.params.id;

  const house = await House.findOne({
    owner: ownerId,
    _id: roomId,
  });

  if (!house) {
    res.status(404);
    throw new Error("House not found!");
  }

  res.json({
    success: true,
    message: "House retrieved successfully!",
    data: house,
  });
});

//* POST /api/house-owner/add-house
const addHouse = asyncHandler(async (req, res) => {
  const ownerId = req.user._id;
  const owner = await User.findById(ownerId);

  if (!owner || owner.role !== "owner") {
    res.status(403);
    throw new Error("Only House Owners can add a new house.");
  }

  const newHouse = new House({
    ...req.body,
    owner: ownerId,
  });

  await newHouse.save();
  res.status(201).json({
    success: true,
    message: "House added successfully!",
    data: newHouse,
  });
});

//* DELETE /api/house-owner/delete-house/:houseId
const deleteHouse = asyncHandler(async (req, res) => {
  const { houseId } = req.params;
  const ownerId = req.user._id;

  const house = await House.findById(houseId);
  if (!house) {
    res.status(404);
    throw new Error("House not found!");
  }

  if (house.owner.toString() !== ownerId.toString()) {
    res.status(403);
    throw new Error("Unauthorized: You do not own this house!");
  }

  await House.findByIdAndDelete(houseId);
  res.json({
    success: true,
    message: "House deleted successfully",
  });
});

//* PUT /api/house-owner/edit-house/:houseId
const updateHouse = asyncHandler(async (req, res) => {
  const { houseId } = req.params;
  const ownerId = req.user._id;

  const house = await House.findById(houseId);
  if (!house) {
    res.status(404);
    throw new Error("House not found!");
  }

  if (house.owner.toString() !== ownerId.toString()) {
    res.status(403);
    throw new Error("Unauthorized: You do not own this house!");
  }

  const updatedHouse = await House.findByIdAndUpdate(houseId, req.body, {
    new: true,
    runValidators: true,
  });

  res.json({
    success: true,
    message: "House updated successfully",
    house: updatedHouse,
  });
});

module.exports = {
  getAllOwnerHouses,
  getHousesByOwner,
  getAHouseByOwner,
  addHouse,
  deleteHouse,
  updateHouse,
};
