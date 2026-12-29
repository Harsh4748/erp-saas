const test = require("node:test");
const assert = require("node:assert/strict");

const Category = require("../models/Category");
const Plan = require("../models/Plan");
const Task = require("../models/Task");
const Tenant = require("../models/Tenant");
const User = require("../models/User");

test("tenant-scoped models expose required tenant and billing fields", () => {
  assert.ok(Category.schema.path("tenantId"));
  assert.ok(Task.schema.path("tenantId"));
  assert.ok(Tenant.schema.path("razorpayCustomerId"));
  assert.ok(Plan.schema.path("razorpayPlanId"));
  assert.ok(Plan.schema.path("features"));
  assert.ok(Plan.schema.path("isActive"));
});

test("category names are unique per tenant", () => {
  const indexes = Category.schema.indexes();
  assert.ok(
    indexes.some(([fields, options]) =>
      fields.tenantId === 1 &&
      fields.name === 1 &&
      options.unique === true
    )
  );
});

test("user role enum includes all supported roles", () => {
  const roleEnum = User.schema.path("role").enumValues;
  assert.deepEqual(roleEnum.sort(), ["admin", "employee", "superadmin", "user"]);
});
