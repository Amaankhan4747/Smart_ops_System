import Activity from "../models/Activity.js";

export function logActivity({ actor, action, entityType, entityId, metadata = {} }) {
  return Activity.create({ actor, action, entityType, entityId, metadata }).catch((error) => {
    console.error("Activity log failed", error.message);
  });
}
