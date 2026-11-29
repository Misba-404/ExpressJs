
const { body, validationResult } = require("express-validator");

exports.registerValidation = [
  body("username").trim().notEmpty().withMessage("Username is required"),

  body("email").trim().isEmail().withMessage("Enter a valid email"),

  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters"),
];
