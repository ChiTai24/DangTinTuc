require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

// Routes imports
const userRoutes = require("./routes/user");
const postRoutes = require("./routes/post");
const categoryRoutes = require("./routes/category");
const favoriteRoutes = require("./routes/favorite");
const commentRoutes = require("./routes/comment");
const suggestionRoutes = require("./routes/suggestion");
const adminRoutes = require("./routes/admin");

// Initialize app
const app = express();

// Connect to Database
connectDB();

// Middleware
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true,
  }),
);

// Body parser
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Debug log middleware
if (process.env.NODE_ENV === "development") {
  app.use((req, res, next) => {
    if (req.method === "PUT" || req.method === "POST") {
      const size = JSON.stringify(req.body).length;
      console.log(`[DEBUG] ${req.method} ${req.url} - Payload: ${(size / 1024 / 1024).toFixed(2)} MB`);
    }
    next();
  });
}

// API routes
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/suggestions", suggestionRoutes);
app.use("/api/admin", adminRoutes);

// Special routes (moved to user rotues ideally, but keeping compatibility for now)
const { auth } = require("./middleware");
const userController = require("./controllers/userController");
app.get("/api/profile", auth, userController.getProfile);
app.get("/api/me", auth, userController.getProfile);

// Error Handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`[SERVER] Running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
