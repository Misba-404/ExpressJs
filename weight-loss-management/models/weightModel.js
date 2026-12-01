const mongoose = require("mongoose");
const mongoosePaginate = require("mongoose-paginate-v2");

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

weightSchema.plugin(mongoosePaginate);

module.exports = mongoose.model("Weight", weightSchema);
