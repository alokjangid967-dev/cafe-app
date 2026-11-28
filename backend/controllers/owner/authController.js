const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../../models/User");
const asyncHandler = require("../../middlewares/asyncHandler");
const {uploadToCloudinary} = require("../../utils/cloudinaryUpload");


/**
 * @desc    Generate JWT Token
 * @param   id
 * @param   role
 */
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d"
    }
  );
};



/**
 * @desc    Register Owner or Staff
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = asyncHandler(async (req, res) => {

  const {
    name,
    email,
    password,
    phone,
    role,
    cafeName,
    cafeAddress,
    cafePhone
  } = req.body;


  // Validate required fields
  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email and password are required");
  }


  // Check existing user
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    res.status(400);
    throw new Error("User already exists with this email");
  }


  // Hash password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);


  // Upload cafe logo to cloudinary (NEW)
  let cafeLogoUrl = "";

  if (req.file) {

    cafeLogoUrl = await uploadToCloudinary(
      req.file.buffer,
      "cafe-logos"
    );

  }


  // Create user
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    phone,
    role: role || "owner",
    cafeName,
    cafeAddress,
    cafePhone,
    cafeLogo: cafeLogoUrl
  });


  // Response
  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      cafeName: user.cafeName,
      cafeLogo: user.cafeLogo,
      token: generateToken(user._id, user.role)
    }
  });

});



/**
 * @desc    Login User
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = asyncHandler(async (req, res) => {

  const { email, password } = req.body;

  // Validate input
  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }


  // Find user
  const user = await User.findOne({ email });

  if (!user) {
    res.status(401);
    throw new Error("Invalid email or password");
  }


  // Compare password
  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    res.status(401);
    throw new Error("Invalid email or password");
  }


  // Success response
  res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      cafeName: user.cafeName,
      token: generateToken(user._id, user.role)
    }
  });

});



/**
 * @desc    Get Logged In User Profile
 * @route   GET /api/auth/profile
 * @access  Private
 */
const getUserProfile = asyncHandler(async (req, res) => {

  const user = await User.findById(req.user._id).select("-password");

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  res.status(200).json({
    success: true,
    data: user
  });

});

/**
 * @desc    Logout User
 * @route   POST /api/auth/logout
 * @access  Public
 */
const logoutUser = asyncHandler(async (req, res) => {

  res.status(200).json({
    success: true,
    message: "User logged out successfully"
  });

});


module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  logoutUser,
};