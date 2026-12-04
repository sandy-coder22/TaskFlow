
import { Router } from "express";
import { supabase } from "../supabase.js";

const router = Router();

// Convert database task into frontend format
function mapTask(row) {
  if (!row) return null;

  return {
    id: row.id,
    title: row.title,
    description: row.description || "",
    dueDate: row.due_date || "",
    priority: row.priority,
    project: row.project || "Inbox",
    completed: Boolean(row.completed),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

// Handle database errors
function handleError(res, error) {
  console.error("Supabase task error:", error);

  return res.status(500).json({
    error: "Database request failed. Check your Supabase setup."
  });
}

// GET: Get only the logged-in user's tasks
router.get("/", async (req, res) => {
  try {
    const {
      search = "",
      status = "all",
      project = "",
      priority = ""
    } = req.query;

    let query = supabase
      .from("tasks")
      .select("*")
      .eq("user_id", req.user.id);

    if (status === "active") {
      query = query.eq("completed", false);
    }

    if (status === "completed") {
      query = query.eq("completed", true);
    }

    if (project && project !== "all") {
      query = query.eq("project", String(project));
    }

    if (["1", "2", "3", "4"].includes(String(priority))) {
      query = query.eq("priority", Number(priority));
    }

    if (String(search).trim()) {
      const term = String(search).trim().replace(/[%_]/g, "");
      query = query.or(
        `title.ilike.%${term}%,description.ilike.%${term}%`
      );
    }

    const { data, error } = await query
      .order("completed", { ascending: true })
      .order("priority", { ascending: true })
      .order("due_date", {
        ascending: true,
        nullsFirst: false
      })
      .order("created_at", { ascending: false });

    if (error) return handleError(res, error);

    res.json((data || []).map(mapTask));
  } catch (error) {
    return handleError(res, error);
  }
});

// GET: Get one task belonging to the logged-in user
router.get("/:id", async (req, res) => {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", req.params.id)
    .eq("user_id", req.user.id)
    .maybeSingle();

  if (error) return handleError(res, error);

  if (!data) {
    return res.status(404).json({
      error: "Task not found"
    });
  }

  res.json(mapTask(data));
});

// POST: Create a task for the logged-in user
router.post("/", async (req, res) => {
  const {
    title,
    description = "",
    dueDate = "",
    priority = 3,
    project = "Inbox"
  } = req.body || {};

  if (!String(title || "").trim()) {
    return res.status(400).json({
      error: "Task title is required."
    });
  }

  const safePriority = Number(priority);

  if (![1, 2, 3, 4].includes(safePriority)) {
    return res.status(400).json({
      error: "Priority must be between 1 and 4."
    });
  }

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      user_id: req.user.id,
      title: String(title).trim(),
      description: String(description).trim(),
      due_date: dueDate || null,
      priority: safePriority,
      project: String(project || "Inbox").trim() || "Inbox"
    })
    .select()
    .single();

  if (error) return handleError(res, error);

  res.status(201).json(mapTask(data));
});

// PUT: Update only the logged-in user's task
router.put("/:id", async (req, res) => {
  const body = req.body || {};

  const { data: existing, error: findError } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", req.params.id)
    .eq("user_id", req.user.id)
    .maybeSingle();

  if (findError) return handleError(res, findError);

  if (!existing) {
    return res.status(404).json({
      error: "Task not found"
    });
  }

  const title =
    body.title === undefined
      ? existing.title
      : String(body.title).trim();

  if (!title) {
    return res.status(400).json({
      error: "Task title is required."
    });
  }

  const priority =
    body.priority === undefined
      ? existing.priority
      : Number(body.priority);

  if (![1, 2, 3, 4].includes(priority)) {
    return res.status(400).json({
      error: "Priority must be between 1 and 4."
    });
  }

  const updates = {
    title,
    description:
      body.description === undefined
        ? existing.description
        : String(body.description).trim(),
    due_date:
      body.dueDate === undefined
        ? existing.due_date
        : body.dueDate || null,
    priority,
    project:
      body.project === undefined
        ? existing.project
        : String(body.project).trim() || "Inbox",
    updated_at: new Date().toISOString()
  };

  const { data, error } = await supabase
    .from("tasks")
    .update(updates)
    .eq("id", req.params.id)
    .eq("user_id", req.user.id)
    .select()
    .single();

  if (error) return handleError(res, error);

  res.json(mapTask(data));
});

// PATCH: Toggle task completion
router.patch("/:id/complete", async (req, res) => {
  const { data: existing, error: findError } = await supabase
    .from("tasks")
    .select("completed")
    .eq("id", req.params.id)
    .eq("user_id", req.user.id)
    .maybeSingle();

  if (findError) return handleError(res, findError);

  if (!existing) {
    return res.status(404).json({
      error: "Task not found"
    });
  }

  const { data, error } = await supabase
    .from("tasks")
    .update({
      completed: !existing.completed,
      updated_at: new Date().toISOString()
    })
    .eq("id", req.params.id)
    .eq("user_id", req.user.id)
    .select()
    .single();

  if (error) return handleError(res, error);

  res.json(mapTask(data));
});

// DELETE: Delete only the logged-in user's task
router.delete("/:id", async (req, res) => {
  const { data, error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", req.params.id)
    .eq("user_id", req.user.id)
    .select("id")
    .maybeSingle();

  if (error) return handleError(res, error);

  if (!data) {
    return res.status(404).json({
      error: "Task not found"
    });
  }

  res.json({
    message: "Task deleted successfully."
  });
});

export default router;
