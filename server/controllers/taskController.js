const Task = require("../models/Task");

exports.createTask = async (req, res) => {
  try {
    const task = await Task.create({
      ...req.body,
      tenantId: req.tenantId || req.user.tenantId,
      createdBy: req.user._id
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getTasks = async (req, res) => {
  try {
    const { role, _id: userId } = req.user;
    let query = {
      isHidden: false,
      tenantId: req.tenantId || req.user.tenantId
    };

    if (role === "user") {
      query.assignedTo = userId;
    }

    // Filters from query params
    if (req.query.categoryId) query.categoryId = req.query.categoryId;
    if (req.query.assignedTo && role === "admin") query.assignedTo = req.query.assignedTo;
    if (req.query.status) query.status = req.query.status;

    const tasks = await Task.find(query).populate("categoryId").populate("assignedTo", "name email");
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        tenantId: req.tenantId || req.user.tenantId
      },
      req.body,
      { new: true }
    );
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    await Task.findOneAndDelete({
      _id: req.params.id,
      tenantId: req.tenantId || req.user.tenantId
    });
    res.json({ message: "Task deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.toggleHideTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      tenantId: req.tenantId || req.user.tenantId
    });
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    task.isHidden = !task.isHidden;
    await task.save();
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const stats = await Task.aggregate([
      {
        $match: {
          tenantId: req.tenantId || req.user.tenantId
        }
      },
      {
        $group: {
          _id: "$assignedTo",
          totalTasks: { $sum: 1 },
          completedTasks: {
            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] }
          },
          pendingTasks: {
            $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] }
          }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "userDetails"
        }
      },
      { $unwind: "$userDetails" },
      {
        $project: {
          userName: "$userDetails.name",
          totalTasks: 1,
          completedTasks: 1,
          pendingTasks: 1
        }
      }
    ]);

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
