const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const User = require("./models/User");
const Movie = require("./models/Movie");
const Review = require("./models/Review");

const app = express();
const PORT = 4000;
const JWT_SECRET = "your_jwt_secret_key";

app.use(cors());
app.use(express.json());

mongoose
  .connect("mongodb://127.0.0.1:27017/moviedb", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

const authenticateToken = (req, res, next) => {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) {
    return res.status(401).json({ success: false, message: "Access denied" });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, message: "Invalid token" });
    }
    req.user = user;
    next();
  });
};

app.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ success: false, message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ email, password: hashedPassword });
    await newUser.save();

    res.json({ success: true, message: "User registered successfully" });
  } catch (err) {
    console.error("❌ Register Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
      expiresIn: "1h",
    });

    res.json({ success: true, token });
  } catch (err) {
    console.error("❌ Login Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/movies", authenticateToken, async (req, res) => {
  try {
    const { title, posterUrl, description, genres, releaseDate } = req.body;
    if (!title || !posterUrl || !description || !genres) {
      return res
        .status(400)
        .json({ success: false, message: "Missing required fields" });
    }

    const newMovie = new Movie({
      title,
      posterUrl,
      description,
      genres,
      releaseDate,
    });
    await newMovie.save();

    res.json({ success: true, movie: newMovie });
  } catch (err) {
    console.error("❌ Movie Save Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/api/movies", async (req, res) => {
  try {
    const movies = await Movie.find();
    res.json({ success: true, movies });
  } catch (err) {
    console.error("❌ Get Movies Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/reviews", authenticateToken, async (req, res) => {
  try {
    const { movieId, rating, reviewText } = req.body;
    if (!movieId || !rating || !reviewText) {
      return res
        .status(400)
        .json({ success: false, message: "All fields required" });
    }

    const review = new Review({
      userId: req.user.id,
      movieId,
      rating,
      reviewText,
    });
    await review.save();

    res.json({ success: true, review });
  } catch (err) {
    console.error("❌ Review Save Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/api/movies/:id/reviews", async (req, res) => {
  try {
    const reviews = await Review.find({ movieId: req.params.id }).populate(
      "userId",
      "email"
    );
    res.json({ success: true, reviews });
  } catch (err) {
    console.error("❌ Get Reviews Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
