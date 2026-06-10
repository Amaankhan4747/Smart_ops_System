import { Activity, AlertTriangle, CheckCircle2, Clock3 } from "lucide-react";
import React from "react";
import { statusLabels } from "../utils/format";

export default function Dashboard({ metrics }) {
  const total = metrics.statusCounts?.reduce((sum, item) => sum + item.count, 0) || 0;
  const done = metrics.statusCounts?.find((item) => item._id === "done")?.count || 0;
  const active = total - done;

  return (
    <section className="dashboard-grid">
      <div className="metric">
        <Clock3 />
        <span>Active tasks</span>
        <strong>{active}</strong>
      </div>
      <div className="metric">
        <CheckCircle2 />
        <span>Completed</span>
        <strong>{done}</strong>
      </div>
      <div className="metric urgent">
        <AlertTriangle />
        <span>Overdue</span>
        <strong>{metrics.overdue || 0}</strong>
      </div>
      <div className="metric">
        <Activity />
        <span>Total tracked</span>
        <strong>{total}</strong>
      </div>
      <div className="workflow-panel">
        {metrics.workflow?.map((status) => {
          const count = metrics.statusCounts?.find((item) => item._id === status)?.count || 0;
          return (
            <div key={status} className="workflow-row">
              <span>{statusLabels[status]}</span>
              <div><i style={{ width: `${Math.min(100, count * 18)}%` }} /></div>
              <b>{count}</b>
            </div>
          );
        })}
      </div>
    </section>
  );
}
