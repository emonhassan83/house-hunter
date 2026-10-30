const { generateToken } = require("../config/jwtToken");
const User = require("../models/userModel");
const asyncHandler = require("express-async-handler");

// Register a user
const createUser = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const findUser = await User.findOne({ email });
  if (!findUser) {
    const newUser = await User.create(req.body);
    const userSafe = newUser.toObject();
    delete userSafe.password;

    const tokenData = {
      id: newUser._id,
      user: newUser.name,
      email: newUser.email,
      role: newUser.role,
    };

    res.status(201).json({
      success: true,
      message: "User created successfully",
      token: generateToken(tokenData),
      data: userSafe,
    });
  } else {
    res.status(400);
    throw new Error("User already exists");
  }
});

// Login a user
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }

  const findUser = await User.findOne({ email });

  if (findUser && (await findUser.isPasswordMatched(password))) {
    const tokenData = {
      id: findUser._id,
      user: findUser.name,
      email: findUser.email,
      role: findUser.role,
    };

    res.json({
      success: true,
      message: "User logged in successfully",
      token: generateToken(tokenData),
    });
  } else {
    res.status(401);
    throw new Error("Invalid Credentials");
  }
});

// Get all users
const getAllUser = asyncHandler(async (req, res) => {
  try {
    const getAllUsers = await User.find().select("-password");
    res.json({
      success: true,
      message: "Users retrieved successfully!",
      data: getAllUsers,
    });
  } catch (error) {
    res.status(500);
    throw new Error(error.message);
  }
});

// Get a single user
const getAUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  try {
    const user = await User.findById(id).select("-password");
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    res.json({
      success: true,
      message: "User retrieved successfully!",
      data: user,
    });
  } catch (error) {
    res.status(500);
    throw new Error(error.message);
  }
});

// Delete a single user
const deleteAUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  try {
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    res.json({
      success: true,
      message: "User deleted successfully!",
    });
  } catch (error) {
    res.status(500);
    throw new Error(error.message);
  }
});

module.exports = {
  createUser,
  loginUser,
  getAllUser,
  getAUser,
  deleteAUser,
};
