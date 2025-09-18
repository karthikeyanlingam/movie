const express = require("express");
const router = express.Router();
const Movie = require("./models/Movie");
const Review = require("./models/Review");
const User = require("./models/User");

router.post("/movies", async (req, res) => {
  try {
    const movie = new Movie(req.body);
    await movie.save();
    res.status(201).json(movie);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post("/reviews", async (req, res) => {
  try {
    const review = new Review(req.body);
    await review.save();
    res.status(201).json(review);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/movies", async (req, res) => {
  try {
    const movies = await Movie.find().lean();
    const reviews = await Review.find().populate("userId").populate("movieId");
    res.json({ movies, reviews });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
