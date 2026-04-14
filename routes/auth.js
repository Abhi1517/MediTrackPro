const express = require("express");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const rateLimit = require("express-rate-limit");

const User = require("../models/User");
const RegistrationRequest = require("../models/RegistrationRequest");
const auth = require("../middleware/auth");
const otpController = require("../controllers/otpController");
const { logAudit } = require("../middleware/auditLog");

const router = express.Router();

// CORS headers for auth routes
router.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,PATCH,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Auth-Token');
  next();
});

/* =========================================
   RATE LIMITER
========================================= */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: "Too many authentication attempts. Try again later.",
  skipSuccessfulRequests: true,
  skip: () => process.env.NODE_ENV === 'test'
});

/* =========================================
   TOKEN GENERATORS
========================================= */
const generateAccessToken = (userId, role, hospitalId) => {
  return jwt.sign(
    { userId, role, hospitalId: hospitalId || null },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
};

const generateRefreshToken = (userId, role, hospitalId) => {
  return jwt.sign(
    { userId, role, hospitalId: hospitalId || null, type: "refresh" },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

/* =========================================
   REGISTER
========================================= */
router.post(
  "/register",
  authLimiter,
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
    body("role")
      .isIn(["patient", "doctor", "receptionist"])
      .withMessage("Invalid role"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const {
        name,
        email,
        password,
        role,
        bloodGroup,
        gender,
        dateOfBirth,
        phone,
        address,
        specialization,
        licenseNumber,
      } = req.body;

      // Check existing user
      if (await User.findOne({ email })) {
        return res.status(400).json({
          success: false,
          message: "Email already registered",
        });
      }

      if (await RegistrationRequest.findOne({ email })) {
        return res.status(400).json({
          success: false,
          message: "Registration request already submitted",
        });
      }

      /* DOCTOR FLOW */
      if (role === "doctor") {
        if (!specialization || !licenseNumber) {
          return res.status(400).json({
            success: false,
            message: "Specialization and license number required",
          });
        }

        const request = new RegistrationRequest({
          name,
          email,
          password,
          specialization,
          licenseNumber,
          phone,
          address,
          requestStatus: "submitted",
        });

        await request.save();

        return res.status(201).json({
          success: true,
          message: "Doctor request submitted. Await admin approval.",
        });
      }

      /* PATIENT / RECEPTIONIST */
      const count = await User.countDocuments({ role: "patient" });

      const patientId = "MED" + String(count + 1).padStart(6, "0");

      const user = new User({
        name,
        email,
        password,
        role,
        patientId,
        status: "approved",
        phone,
        address,
        bloodGroup,
        gender,
        dateOfBirth,
      });

      await user.save();

      const accessToken = generateAccessToken(
        user._id,
        user.role,
        user.hospitalId
      );

      const refreshToken = generateRefreshToken(
        user._id,
        user.role,
        user.hospitalId
      );

      await logAudit(
        { user: { userId: user._id }, ip: req.ip },
        "CREATE_USER",
        "User",
        user._id,
        { email, role },
        201,
        null
      );

      return res.status(201).json({
        success: true,
        accessToken,
        refreshToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          patientId: user.patientId,
        },
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

/* =========================================
   LOGIN
========================================= */
router.post(
  "/login",
  authLimiter,
  [
    body("email").isEmail().withMessage("Valid email required"),
    body("password").exists().withMessage("Password required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { email, password } = req.body;

      const user = await User.findOne({ email });

      if (!user) {
        return res.status(400).json({
          success: false,
          message: "Invalid credentials",
        });
      }

      const isMatch = await user.comparePassword(password);

      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: "Invalid credentials",
        });
      }

      if (user.role === "doctor" && user.status !== "approved") {
        return res.status(403).json({
          success: false,
          message: "Doctor not approved yet",
        });
      }

      const accessToken = generateAccessToken(
        user._id,
        user.role,
        user.hospitalId
      );

      const refreshToken = generateRefreshToken(
        user._id,
        user.role,
        user.hospitalId
      );

      await logAudit(
        { user: { userId: user._id }, ip: req.ip },
        "LOGIN",
        "User",
        user._id,
        { email },
        200,
        null
      );

      return res.json({
        success: true,
        accessToken,
        refreshToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          patientId: user.patientId,
        },
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

/* =========================================
   REFRESH TOKEN
========================================= */
router.post("/refresh-token", async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: "Refresh token required",
      });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
    );

    if (decoded.type !== "refresh") {
      return res.status(401).json({
        success: false,
        message: "Invalid token type",
      });
    }

    const newAccessToken = generateAccessToken(
      decoded.userId,
      decoded.role,
      decoded.hospitalId
    );

    return res.json({
      success: true,
      accessToken: newAccessToken,
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token",
    });
  }
});

/* =========================================
   GET CURRENT USER
========================================= */
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");

    return res.json({
      success: true,
      user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

/* =========================================
   PASSWORD RESET
========================================= */
router.post("/forgot-password", otpController.forgotPassword);
router.post("/verify-otp", otpController.verifyOTP);
router.post("/reset-password", otpController.resetPassword);

module.exports = router;