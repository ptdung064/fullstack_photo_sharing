const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const router = express.Router();

router.get("/list", async (request, response) => {
  try {
    const users = await User.find()
      .select("_id first_name last_name")
      .lean();
    response.json(users);
  } catch (error) {
    console.error("Unable to fetch users:", error);
    response.status(500).json({ error: "Unable to fetch users." });
  }
});

router.get("/:id", async (request, response) => {
  const { id } = request.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ error: `Invalid user id: ${id}` });
  }

  try {
    const user = await User.findById(id)
      .select("_id first_name last_name location description occupation")
      .lean();

    if (!user) {
      return response.status(400).json({ error: `User not found: ${id}` });
    }

    response.json(user);
  } catch (error) {
    console.error(`Unable to fetch user ${id}:`, error);
    response.status(500).json({ error: "Unable to fetch user." });
  }
});

module.exports = router;