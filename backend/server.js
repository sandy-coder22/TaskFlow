
import "dotenv/config";
import express from "express";
import cors from "cors";

import tasksRouter from "./routes/tasks.js";
import { supabase, supabaseAuth } from "./supabase.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Allowed frontend websites
const allowedOrigins = [
  "http://localhost:5173",
  "https://bucolic-scone-e89d31.netlify.app"
];

if (process.env.CLIENT_ORIGIN) {
  allowedOrigins.push(process.env.CLIENT_ORIGIN.replace(/\/$/, ""));
}

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Origin not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));

// Handle JSON requests
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/api/health", async (_req, res) => {
  const { error } = await supabase
    .from("tasks")
    .select("id", { head: true, count: "exact" });

  if (error) {
    return res.status(500).json({
      status: "error",
      message: "Supabase connection failed."
    });
  }

  res.json({
    status: "ok",
    message: "TaskFlow API and Supabase are connected"
  });
});

// Verify Supabase login token
async function authenticateUser(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "Please log in to continue."
      });
    }

    const token = authHeader.split(" ")[1];

    const {
      data: { user },
      error
    } = await supabaseAuth.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({
        error: "Invalid or expired login session."
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Authentication error:", error.message);

    return res.status(401).json({
      error: "Authentication failed."
    });
  }
}

// Protected task routes
app.use("/api/tasks", authenticateUser, tasksRouter);

// Projects route
app.get("/api/projects", authenticateUser, async (req, res) => {
  const { data, error } = await supabase
    .from("tasks")
    .select("project")
    .eq("user_id", req.user.id);

  if (error) {
    return res.status(500).json({
      error: "Could not load projects."
    });
  }

  const projects = [
    ...new Set((data || []).map((row) => row.project).filter(Boolean))
  ].sort();

  res.json(projects);
});

// API not found
app.use("/api", (_req, res) => {
  res.status(404).json({
    error: "API route not found"
  });
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);

  res.status(500).json({
    error: "Something went wrong on the server."
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`TaskFlow API running on port ${PORT}`);
});
