import { Save } from "lucide-react";
import React, { useState } from "react";
import { departments } from "../utils/options";

export default function TaskForm({ users, onCreate }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "todo",
    priority: "medium",
    assignee: "",
    department: "Operations",
    dueDate: "",
    tags: ""
  });

  const submit = async (event) => {
    event.preventDefault();
    await onCreate({
      ...form,
      assignee: form.assignee || null,
      tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
    });
    setForm({ ...form, title: "", description: "", tags: "" });
  };

  return (
    <form className="task-form" onSubmit={submit}>
      <label>
        Title
        <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
      </label>
      <label>
        Assignee
        <select value={form.assignee} onChange={(event) => setForm({ ...form, assignee: event.target.value })}>
          <option value="">Unassigned</option>
          {users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}
        </select>
      </label>
      <label>
        Priority
        <select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </label>
      <label>
        Department
        <select value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })}>
          {departments.map((department) => (
            <option key={department} value={department}>{department}</option>
          ))}
        </select>
      </label>
      <label>
        Due date
        <input type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} />
      </label>
      <label className="wide">
        Description
        <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
      </label>
      <label>
        Tags
        <input value={form.tags} placeholder="ops, escalation" onChange={(event) => setForm({ ...form, tags: event.target.value })} />
      </label>
      <button className="primary" type="submit"><Save size={16} /> Create task</button>
    </form>
  );
}
