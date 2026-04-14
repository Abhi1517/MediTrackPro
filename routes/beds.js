const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

const {
  getAllBeds,
  getBedStats,
  createBeds,
  assignPatient,
  dischargePatient,
  markBedClean,
  getAvailablePatients,
} = require("../controllers/bedController");

// ===============================
// ✅ ROLE-BASED ACCESS CONTROL
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };
};

// ===============================
// ✅ ALL ROUTES REQUIRE LOGIN
router.use(auth);

// ===============================
// ✅ GET ALL BEDS
router.get("/", getAllBeds);

// ===============================
// ✅ BED STATS
router.get("/stats", getBedStats);

// ===============================
// ✅ GET PATIENTS FOR ASSIGNMENT
router.get("/available-patients", getAvailablePatients);

// ===============================
// ✅ CREATE BEDS (ADMIN ONLY)
router.post("/", authorize("admin"), createBeds);

// ===============================
// ✅ ASSIGN PATIENT (ADMIN / RECEPTIONIST)
router.put(
  "/:id/assign",
  authorize("admin", "receptionist"),
  assignPatient
);

// ===============================
// ✅ DISCHARGE PATIENT
router.put(
  "/:id/discharge",
  authorize("admin", "receptionist"),
  dischargePatient
);

// ===============================
// ✅ MARK BED CLEAN
router.put(
  "/:id/clean",
  authorize("admin", "receptionist"),
  markBedClean
);

module.exports = router;