require("dotenv").config();

const express = require("express");
const path = require("path");
const logger = require("morgan");
const session = require("express-session");
const expressLayouts = require("express-ejs-layouts");

require("./database/db");

const authRouter = require("./routes/auth");
const weightRouter = require("./routes/weight");

const app = express();

// View engine configuration

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use(expressLayouts);

app.set("layout", "layout");

// Middlewares

app.use(logger("dev"));

app.use(express.json());

app.use(express.urlencoded({ extended: false }));

app.use(express.static(path.join(__dirname, "public")));

// Session configuration

app.use(
  session({
    secret: process.env.SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    cookie: {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    },
  }),
);

// Make logged-in user available in EJS files

app.use((req, res, next) => {
  res.locals.user = req.session.userId || null;

  res.locals.userName = req.session.userName || null;

  next();
});

// Home route

app.get("/", (req, res) => {
  if (req.session.userId) {
    return res.redirect("/dashboard");
  }

  res.redirect("/login");
});

// Register routes

app.use("/", authRouter);

app.use("/", weightRouter);

// Handle invalid routes

app.use((req, res) => {
  res.status(404).send("Page not found");
});

// Error handler

app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).send("Internal Server Error");
});

module.exports = app;
