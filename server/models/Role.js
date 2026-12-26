const mongoose = require("mongoose");

const roleSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  permissions: [
    {
      moduleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Module"
      },
      actions: [
        {
          type: String,
          enum: ["read", "create", "update", "delete", "approve", "export", "report"]
        }
      ]
    }
  ]
});

module.exports = mongoose.model("Role", roleSchema);