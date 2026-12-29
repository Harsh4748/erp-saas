const User = require("../models/User");
const bcrypt = require("bcryptjs");
const Tenant = require("../models/Tenant");
// ================= GET USERS =================
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({ tenantId: req.tenantId }).select("-password");

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= CREATE USER =================
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const tenant = await Tenant.findById(req.tenantId).populate("plan");

    const userCount = await User.countDocuments({
      tenantId: req.tenantId
    });

    const maxUsers = tenant?.plan?.maxUsers;
    if (typeof maxUsers === "number" && userCount >= maxUsers) {
      return res.status(403).json({
        message: "User limit reached. Upgrade your plan."
      });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
      role: role || "user",
      tenantId: req.tenantId
    });

    const userResponse = user.toObject();
    delete userResponse.password;
    res.status(201).json(userResponse);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= UPDATE ROLE / PROFILE =================
exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (email !== undefined) updates.email = email;
    if (role !== undefined) updates.role = role;

    const user = await User.findOneAndUpdate(
      { _id: id, tenantId: req.tenantId },
      updates,
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= DELETE USER =================
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findOneAndDelete({
      _id: id,
      tenantId: req.tenantId
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};