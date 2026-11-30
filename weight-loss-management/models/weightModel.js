const mongoose = require("mongoose");

const weightSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    weight: {
      type: Number,
      required: true,
      min: 1,
    },

    date: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

weightSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Weight", weightSchema);
