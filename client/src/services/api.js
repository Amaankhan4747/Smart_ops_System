const API_URL = import.meta.env.VITE_API_URL || "/api";

function getToken() {
  return localStorage.getItem("smartops_token");
}

async function request(path, options = {}) {
  const isForm = options.body instanceof FormData;
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(isForm ? {} : { "Content-Type": "application/json" }),
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      ...options.headers
    }
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Request failed" }));
    throw new Error(error.message || "Request failed");
  }

  if (options.raw) return response;
  return response.json();
}

export const api = {
  login: (payload) => request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  signup: (payload) => request("/auth/signup", { method: "POST", body: JSON.stringify(payload) }),
  me: () => request("/auth/me"),
  users: () => request("/users"),
  dashboard: () => request("/dashboard"),
  tasks: (params = {}) => {
    const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value)).toString();
    return request(`/tasks${query ? `?${query}` : ""}`);
  },
  createTask: (payload) => request("/tasks", { method: "POST", body: JSON.stringify(payload) }),
  updateTask: (id, payload) => request(`/tasks/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  addComment: (id, body) => request(`/tasks/${id}/comments`, { method: "POST", body: JSON.stringify({ body }) }),
  notifications: () => request("/notifications"),
  markNotificationsRead: () => request("/notifications/read", { method: "PATCH", body: JSON.stringify({}) }),
  importCsv: (file) => {
    const form = new FormData();
    form.append("file", file);
    return request("/tasks/import/csv", { method: "POST", body: form });
  },
  exportCsv: () => request("/tasks/export/csv", { raw: true })
};
