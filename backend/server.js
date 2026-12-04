
import "dotenv/config";
import express from "express";
import cors from "cors";

import tasksRouter from "./routes/tasks.js";
import { supabase, supabaseAuth } from "./supabase.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173"
  })
);

app.use(express.json({ limit: "1mb" }));

// Check whether the backend and Supabase are running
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

// Verify the Supabase login token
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

// Protect task routes
app.use("/api/tasks", authenticateUser, tasksRouter);

// Return only projects belonging to the logged-in user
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

app.use("/api", (_req, res) => {
  res.status(404).json({
    error: "API route not found"
  });
});

app.use((err, _req, res, _next) => {
  console.error(err);

  res.status(500).json({
    error: "Something went wrong on the server."
  });
});

app.listen(PORT, () => {
  console.log(`TaskFlow API running at http://localhost:${PORT}`);
});
