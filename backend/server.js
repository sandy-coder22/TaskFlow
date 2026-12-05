
import "dotenv/config";
import express from "express";
import cors from "cors";

import tasksRouter from "./routes/tasks.js";
import { supabase, supabaseAuth } from "./supabase.js";

const app = express();
const PORT = process.env.PORT || 5000;

// ======================================
// 1. ALLOWED FRONTEND WEBSITES
// ======================================

const allowedOrigins = [
  "http://localhost:5173",
  "https://bucolic-scone-e89d31.netlify.app",
  "https://sandy-coder22.github.io"
];

// Add any additional frontend origin from Render
if (process.env.CLIENT_ORIGIN) {
  const clientOrigin = process.env.CLIENT_ORIGIN.replace(/\/$/, "");

  if (!allowedOrigins.includes(clientOrigin)) {
    allowedOrigins.push(clientOrigin);
  }
}

// ======================================
// 2. CORS CONFIGURATION
// ======================================

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests without an Origin header
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.log("Blocked CORS origin:", origin);

    return callback(new Error("Origin not allowed by CORS"));
  },

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS"
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization"
  ],

  credentials: true,
  optionsSuccessStatus: 204
};

// Apply CORS before routes and authentication
app.use(cors(corsOptions));

// Handle JSON requests
app.use(express.json({ limit: "1mb" }));

// ======================================
// 3. HEALTH CHECK
// ======================================

app.get("/api/health", async (_req, res) => {
  try {
    const { error } = await supabase
      .from("tasks")
      .select("id", { head: true, count: "exact" });

    if (error) {
      console.error("Supabase health check error:", error.message);

      return res.status(500).json({
        status: "error",
        message: "Supabase connection failed."
      });
    }

    return res.json({
      status: "ok",
      message: "TaskFlow API and Supabase are connected"
    });

  } catch (error) {
    console.error("Health check error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Health check failed."
    });
  }
});

// ======================================
// 4. SUPABASE USER AUTHENTICATION
// ======================================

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

// ======================================
// 5. TASK ROUTES
// ======================================

app.use(
  "/api/tasks",
  authenticateUser,
  tasksRouter
);

// ======================================
// 6. PROJECTS ROUTE
// ======================================

app.get(
  "/api/projects",
  authenticateUser,
  async (req, res) => {
    try {
      const { data, error } = await supabase
        .from("tasks")
        .select("project")
        .eq("user_id", req.user.id);

      if (error) {
        console.error("Projects error:", error.message);

        return res.status(500).json({
          error: "Could not load projects."
        });
      }

      const projects = [
        ...new Set(
          (data || [])
            .map((row) => row.project)
            .filter(Boolean)
        )
      ].sort();

      return res.json(projects);

    } catch (error) {
      console.error("Projects route error:", error.message);

      return res.status(500).json({
        error: "Something went wrong while loading projects."
      });
    }
  }
);

// ======================================
// 7. UNKNOWN API ROUTES
// ======================================

app.use("/api", (_req, res) => {
  res.status(404).json({
    error: "API route not found"
  });
});

// ======================================
// 8. GLOBAL ERROR HANDLER
// ======================================

app.use((err, _req, res, _next) => {
  console.error("Server error:", err.message);

  if (err.message === "Origin not allowed by CORS") {
    return res.status(403).json({
      error: "This website is not allowed to access TaskFlow."
    });
  }

  return res.status(500).json({
    error: "Something went wrong on the server."
  });
});

// ======================================
// 9. START SERVER
// ======================================

app.listen(PORT, () => {
  console.log(`TaskFlow API running on port ${PORT}`);
  console.log("Allowed frontend origins:", allowedOrigins);
});
