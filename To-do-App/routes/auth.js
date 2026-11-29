const express = require("express");
const router = express.Router();

const bcrypt = require("bcrypt");
const { body, validationResult } = require("express-validator");
const authController = require("../controllers/authController");
const authValidation = require("../middleware/authValidations");

const User = require("../models/User");

// GET: Login page
router.get("/login", authController.getLogin);

// GET: Register page
router.get("/register", authController.getRegister);

// POST: Register user
router.post(
  "/register",
  authValidation.registerValidation,
  authController.register,
);

// POST: Login user
router.post(
  "/login",
  [
    body("email").trim().isEmail().withMessage("Enter a valid email"),

    body("password").notEmpty().withMessage("Password is required"),
  ],
  authController.login,
);

// POST: Logout user
router.post("/logout", authController.logout);

module.exports = router;
