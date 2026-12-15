const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const { hashPassword } = require("../lib/password");
const router = express.Router();

router.post("/", async (request, response) => {
  const body = request.body || {};
  const {
    login_name: rawLoginName,
    password,
    first_name: rawFirstName,
    last_name: rawLastName,
    location = "",
    description = "",
    occupation = "",
  } = body;

  const login_name =
    typeof rawLoginName === "string" ? rawLoginName.trim().toLowerCase() : "";
  const first_name =
    typeof rawFirstName === "string" ? rawFirstName.trim() : "";
  const last_name =
    typeof rawLastName === "string" ? rawLastName.trim() : "";

  if (!login_name) {
    return response.status(400).json({ error: "Login name is required." });
  }
  if (typeof password !== "string" || !password.trim()) {
    return response.status(400).json({ error: "Password is required." });
  }
  if (!first_name) {
    return response.status(400).json({ error: "First name is required." });
  }
  if (!last_name) {
    return response.status(400).json({ error: "Last name is required." });
  }

  try {
    const existingUser = await User.findOne({ login_name }).select("_id");
    if (existingUser) {
      return response.status(400).json({ error: "Login name is already in use." });
    }

    const user = await User.create({
      login_name,
      password: hashPassword(password),
      first_name,
      last_name,
      location: typeof location === "string" ? location.trim() : "",
      description: typeof description === "string" ? description.trim() : "",
      occupation: typeof occupation === "string" ? occupation.trim() : "",
    });

    response.status(201).json({
      _id: String(user._id),
      login_name: user.login_name,
      first_name: user.first_name,
      last_name: user.last_name,
    });
  } catch (error) {
    if (error.code === 11000) {
      return response.status(400).json({ error: "Login name is already in use." });
    }
    console.error("Unable to register user:", error);
    response.status(500).json({ error: "Unable to register user." });
  }
});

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
      .select("_id login_name first_name last_name location description occupation")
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