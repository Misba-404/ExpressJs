const express = require("express");
const router = express.Router();

const mongoose = require("mongoose");

const { body, validationResult } = require("express-validator");

const Weight = require("../models/weightModel");

const isAuthenticated = require("../middleware/auth");

// Protect all routes in this file

router.use(isAuthenticated);

// Get today's date in Indian Standard Time

function getToday() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === "year").value;
  const month = parts.find((p) => p.type === "month").value;
  const day = parts.find((p) => p.type === "day").value;

  return `${year}-${month}-${day}`;
}

// Weight validation

const validateWeight = [
  body("weight")
    .isFloat({ min: 1 })
    .withMessage("Enter a valid weight of at least 1 kg"),
];

// Dashboard and pagination

router.get("/dashboard", async (req, res, next) => {
  try {
    const limit = 5;

    const filter = {
      user: req.session.userId,
    };

    const totalRecords = await Weight.countDocuments(filter);

    const totalPages = Math.max(1, Math.ceil(totalRecords / limit));

    const requestedPage = parseInt(req.query.page, 10) || 1;

    const page = Math.min(totalPages, Math.max(1, requestedPage));

    const weights = await Weight.find(filter)
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const message = req.session.message || null;
    const result = req.session.result || null;

    delete req.session.message;
    delete req.session.result;

    res.render("dashboard", {
      weights,
      page,
      totalPages,
      message,
      result,
    });
  } catch (error) {
    next(error);
  }
});

// Add weight

router.post("/weight/add", validateWeight, async (req, res, next) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      req.session.message = {
        type: "danger",
        text: errors.array()[0].msg,
      };

      return res.redirect("/dashboard");
    }

    const today = getToday();

    const existingWeight = await Weight.findOne({
      user: req.session.userId,
      date: today,
    });

    if (existingWeight) {
      req.session.message = {
        type: "danger",
        text: "You have already added your weight today",
      };

      return res.redirect("/dashboard");
    }

    const newWeight = new Weight({
      user: req.session.userId,
      weight: req.body.weight,
      date: today,
    });

    await newWeight.save();

    req.session.message = {
      type: "success",
      text: "Weight added successfully",
    };

    res.redirect("/dashboard");
  } catch (error) {
    if (error.code === 11000) {
      req.session.message = {
        type: "danger",
        text: "You have already added your weight today",
      };

      return res.redirect("/dashboard");
    }

    next(error);
  }
});

// Display edit page

router.get("/weight/edit/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send("Weight record not found");
    }

    const weight = await Weight.findOne({
      _id: req.params.id,
      user: req.session.userId,
    });

    if (!weight) {
      return res.status(404).send("Weight record not found");
    }

    res.render("edit-weight", {
      weight,
      errors: [],
    });
  } catch (error) {
    next(error);
  }
});

// Update weight

router.post("/weight/edit/:id", validateWeight, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send("Weight record not found");
    }

    const weight = await Weight.findOne({
      _id: req.params.id,
      user: req.session.userId,
    });

    if (!weight) {
      return res.status(404).send("Weight record not found");
    }

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.render("edit-weight", {
        weight,
        errors: errors.array(),
      });
    }

    weight.weight = req.body.weight;

    await weight.save();

    req.session.message = {
      type: "success",
      text: "Weight updated successfully",
    };

    res.redirect("/dashboard");
  } catch (error) {
    next(error);
  }
});

// Delete weight

router.post("/weight/delete/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send("Weight record not found");
    }

    const weight = await Weight.findOneAndDelete({
      _id: req.params.id,
      user: req.session.userId,
    });

    if (!weight) {
      return res.status(404).send("Weight record not found");
    }

    req.session.message = {
      type: "success",
      text: "Weight deleted successfully",
    };

    res.redirect("/dashboard");
  } catch (error) {
    next(error);
  }
});

// Calculate weight loss

router.post(
  "/weight/calculate",
  [
    body("fromDate")
      .isISO8601({ strict: true })
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage("Select a valid starting date"),

    body("toDate")
      .isISO8601({ strict: true })
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage("Select a valid ending date"),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        req.session.message = {
          type: "danger",
          text: "Please select valid dates",
        };

        return res.redirect("/dashboard");
      }

      const { fromDate, toDate } = req.body;

      if (fromDate > toDate) {
        req.session.message = {
          type: "danger",
          text: "Starting date must not be after ending date",
        };

        return res.redirect("/dashboard");
      }

      const startingWeight = await Weight.findOne({
        user: req.session.userId,
        date: fromDate,
      });

      const endingWeight = await Weight.findOne({
        user: req.session.userId,
        date: toDate,
      });

      if (!startingWeight || !endingWeight) {
        req.session.message = {
          type: "danger",
          text: "Weight records are required on both selected dates",
        };

        return res.redirect("/dashboard");
      }

      const difference = startingWeight.weight - endingWeight.weight;

      req.session.result = {
        fromDate,
        toDate,
        startingWeight: startingWeight.weight,
        endingWeight: endingWeight.weight,
        difference,
      };

      res.redirect("/dashboard");
    } catch (error) {
      next(error);
    }
  },
);

module.exports = router;
