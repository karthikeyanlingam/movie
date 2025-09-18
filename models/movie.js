const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    posterUrl: { type: String, required: true },
    description: { type: String, required: true },
    genres: [{ type: String }],
    releaseDate: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Movie", movieSchema);
