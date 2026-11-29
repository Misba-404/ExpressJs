const express = require("express");
const router = express.Router();
const Task = require("../models/Task");
const { body, validationResult } = require("express-validator");
const requireAuth = require("../middleware/auth");

// GET: Dashboard
router.get("/", requireAuth,async (req, res) => {
  try {
    const tasks = await Task.find({
      user: req.session.userId,
    });

    res.render("dashboard", {
      tasks,
      errors: [],
      old: {},
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Unable to load dashboard");
  }
});

// POST: Create task
router.post(
  "/tasks",
  [
    body("title").trim().notEmpty().withMessage("Task title is required"),

    body("description").trim(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        const tasks = await Task.find({
          user: req.session.userId,
        });

        return res.status(400).render("dashboard", {
          tasks,
          errors: errors.array(),
          old: req.body,
        });
      }

      const { title, description } = req.body;

      const newTask = new Task({
        title,
        description,
        user: req.session.userId,
      });

      await newTask.save();

      res.redirect("/dashboard");
    } catch (error) {
      console.error(error);
      res.status(500).send("Unable to create task");
    }
  },
);

// GET: Edit task page
router.get("/tasks/:id/edit", async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.session.userId,
    });

    if (!task) {
      return res.status(404).send("Task not found");
    }

    res.render("edit-task", {
      task,
      errors: [],
    });
  } catch (error) {
    console.error(error);
    res.status(400).send("Invalid task ID");
  }
});

// POST: Update task
router.post(
  "/tasks/:id/edit",
  [
    body("title").trim().notEmpty().withMessage("Task title is required"),

    body("description").trim(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);

      const task = await Task.findOne({
        _id: req.params.id,
        user: req.session.userId,
      });

      if (!task) {
        return res.status(404).send("Task not found");
      }

      if (!errors.isEmpty()) {
        task.title = req.body.title;
        task.description = req.body.description;

        return res.status(400).render("edit-task", {
          task,
          errors: errors.array(),
        });
      }

      task.title = req.body.title;
      task.description = req.body.description;

      await task.save();

      res.redirect("/dashboard");
    } catch (error) {
      console.error(error);
      res.status(400).send("Unable to update task");
    }
  },
);

// POST: Delete task
router.post("/tasks/:id/delete", async (req, res) => {
  try {
    const deletedTask = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.session.userId,
    });

    if (!deletedTask) {
      return res.status(404).send("Task not found");
    }

    res.redirect("/dashboard");
  } catch (error) {
    console.error(error);
    res.status(400).send("Unable to delete task");
  }
});

module.exports = router;
