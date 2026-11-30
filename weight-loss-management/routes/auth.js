const express = require("express");
const router = express.Router();

const bcrypt = require("bcrypt");

const { body, validationResult } = require("express-validator");

const User = require("../models/userModel");

// Display registration page

router.get("/register", (req, res) => {
  res.render("register", {
    errors: [],
  });
});

// Register user

router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),

    body("email").trim().isEmail().withMessage("Enter a valid email"),

    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must contain at least 8 characters"),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.render("register", {
          errors: errors.array(),
        });
      }

      const { name, password } = req.body;
      const email = req.body.email.toLowerCase();

      const existingUser = await User.findOne({ email });

      if (existingUser) {
        return res.render("register", {
          errors: [{ msg: "Email already registered" }],
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = new User({
        name,
        email,
        password: hashedPassword,
      });

      await newUser.save();

      res.redirect("/login");
      
    } catch (error) {
      if (error.code === 11000) {
        return res.render("register", {
          errors: [{ msg: "Email already registered" }],
        });
      }

      next(error);
    }
  },
);

// Display login page

router.get("/login", (req, res) => {
  res.render("login", {
    error: null,
  });
});

// Login user

router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();

    const password = String(req.body.password || "");

    const user = await User.findOne({ email });

    if (!user) {
      return res.render("login", {
        error: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.render("login", {
        error: "Invalid email or password",
      });
    }

    req.session.regenerate((error) => {
      if (error) return next(error);

      req.session.userId = user._id.toString();
      req.session.userName = user.name;

      req.session.save((error) => {
        if (error) return next(error);

        res.redirect("/dashboard");
      });
    });
  } catch (error) {
    next(error);
  }
});

// Logout user

router.post("/logout", (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);

    res.clearCookie("connect.sid");

    res.redirect("/login");
  });
});

module.exports = router;
