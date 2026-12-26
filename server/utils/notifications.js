const Activity = require("../models/Activity");

/**
 * Send a notification to a specific tenant/user and persist it.
 * @param {Object} io - Socket.io instance
 * @param {Object} data - Notification data { tenantId, user, action, title, message, link, priority }
 */
const sendNotification = async (io, data) => {
  try {
    const activity = await Activity.create({
      tenantId: data.tenantId,
      user: data.user,
      action: data.action,
      title: data.title,
      message: data.message,
      link: data.link,
      priority: data.priority || "medium"
    });

    if (io) {
      // Emit to the specific tenant room
      io.to(data.tenantId.toString()).emit("activity", activity);
      console.log(`Notification emitted to tenant ${data.tenantId}`);
    }

    return activity;
  } catch (error) {
    console.error("Error sending notification:", error);
  }
};

module.exports = { sendNotification };
