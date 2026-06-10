import Notification from "../models/Notification.js";

export async function notifyUsers({ recipients = [], actor, task, type, message }) {
  const uniqueRecipients = [...new Set(recipients.map((id) => id?.toString()).filter(Boolean))]
    .filter((id) => id !== actor.toString());
  if (uniqueRecipients.length === 0) return [];

  return Notification.insertMany(
    uniqueRecipients.map((recipient) => ({
      recipient,
      actor,
      task,
      type,
      message
    }))
  );
}
