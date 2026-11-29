const express = require("express");
const router = express.Router();

const bcrypt = require("bcrypt");
const { body, validationResult } = require("express-validator");

const User = require("../models/User");

// Display Login Page
exports.getLogin = (req, res) => {
  res.render("login");
};

// Display register Page
exports.getRegister = (req, res) => {
  res.render("register");
};

//Register user
exports.register = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.render("register", {
      errors: errors.array(),
      old: req.body,
    });
  }

  try {
    const { username, email, password } = req.body;

    // Check whether email already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.render("register", {
        errors: [{ msg: "Email already registered" }],
        old: req.body,
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    res.redirect("/auth/login");
  } catch (error) {
    console.error(error);
    res.status(500).send("Something went wrong");
  }
};

// Login user
exports.login = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.render("login", {
      errors: errors.array(),
    });
  }

  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });

    if (!user) {
      return res.render("login", {
        errors: [{ msg: "Invalid email or password" }],
      });
    }

    // Compare entered password with hashed password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.render("login", {
        errors: [{ msg: "Invalid email or password" }],
      });
    }

    req.session.userId = user._id;
    req.session.username = user.username;

    res.redirect("/dashboard");
  } catch (error) {
    console.error(error);
    res.status(500).send("Something went wrong");
  }
};

exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).send("Logout failed");
    }

    res.clearCookie("connect.sid");
    res.redirect("/auth/login");
  });
};
