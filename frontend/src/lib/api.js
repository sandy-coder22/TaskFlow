
import { supabase } from "./supabase";

const API_BASE =
  import.meta.env.VITE_API_URL ||
  "https://taskflow-backend-sm9e.onrender.com/api";

async function request(path, options = {}) {
  // Get the currently logged-in user's session
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw new Error("Unable to check login session.");
  }

  const accessToken = data.session?.access_token;

  if (!accessToken) {
    throw new Error("Please log in before accessing your tasks.");
  }

  const { headers: customHeaders = {}, ...fetchOptions } = options;

  const response = await fetch(`${API_BASE}${path}`, {
    ...fetchOptions,
    headers: {
      "Content-Type": "application/json",
      ...customHeaders,
      Authorization: `Bearer ${accessToken}`
    }
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      payload?.error || "Request failed. Please try again."
    );
  }

  return payload;
}

export const api = {
  getTasks: (params = {}) => {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== "" && value !== null && value !== undefined) {
        query.set(key, value);
      }
    });

    return request(
      `/tasks${query.toString() ? `?${query}` : ""}`
    );
  },

  getProjects: () => request("/projects"),

  createTask: (task) =>
    request("/tasks", {
      method: "POST",
      body: JSON.stringify(task)
    }),

  updateTask: (id, task) =>
    request(`/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify(task)
    }),

  toggleTask: (id) =>
    request(`/tasks/${id}/complete`, {
      method: "PATCH"
    }),

  deleteTask: (id) =>
    request(`/tasks/${id}`, {
      method: "DELETE"
    })
};
