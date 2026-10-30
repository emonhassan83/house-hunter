const User = require("../models/userModel");
const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");

const authMiddleware = asyncHandler(async (req, res, next) => {
  let token = req.headers.authorization;

  if (!token) {
    res.status(401);
    throw new Error("You are not authorized! No token provided.");
  }

  if (token.startsWith("Bearer ")) {
    token = token.slice(7).trim();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded?.id || decoded?._id;

    if (!userId) {
      res.status(401);
      throw new Error("Invalid token payload!");
    }

    const user = await User.findById(userId).select("-password");
    if (!user) {
      res.status(401);
      throw new Error("User associated with this token no longer exists!");
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401);
    throw new Error("Not authorized: " + (error.message || "Invalid or expired token!"));
  }
});

module.exports = { authMiddleware };
