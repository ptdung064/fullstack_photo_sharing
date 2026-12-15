const express = require("express");
const User = require("../db/userModel");
const { verifyPassword } = require("../lib/password");

const router = express.Router();
const publicUserFields = "_id login_name first_name last_name";

router.post("/login", async (request, response) => {
  const body = request.body || {};
  const loginName = String(body.login_name || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (!loginName || !password) {
    return response.status(400).json({ error: "Login name and password are required." });
  }

  try {
    const user = await User.findOne({ login_name: loginName });
    if (!user || !verifyPassword(password, user.password)) {
      return response.status(400).json({ error: "Login name or password is incorrect." });
    }

    request.session.regenerate((error) => {
      if (error) {
        console.error("Unable to create login session:", error);
        return response.status(500).json({ error: "Unable to log in." });
      }

      request.session.userId = String(user._id);
      request.session.save((saveError) => {
        if (saveError) {
          console.error("Unable to save login session:", saveError);
          return response.status(500).json({ error: "Unable to log in." });
        }

        response.json({
          _id: String(user._id),
          login_name: user.login_name,
          first_name: user.first_name,
          last_name: user.last_name,
        });
      });
    });
  } catch (error) {
    console.error("Unable to log in:", error);
    response.status(500).json({ error: "Unable to log in." });
  }
});

router.post("/logout", (request, response) => {
  if (!request.session.userId) {
    return response.status(400).json({ error: "No user is currently logged in." });
  }

  request.session.destroy((error) => {
    if (error) {
      console.error("Unable to end login session:", error);
      return response.status(500).json({ error: "Unable to log out." });
    }

    response.clearCookie("photo.sid");
    response.status(200).json({ message: "Logged out." });
  });
});

router.get("/session", async (request, response) => {
  if (!request.session.userId) {
    return response.status(401).json({ error: "Please log in." });
  }

  try {
    const user = await User.findById(request.session.userId)
      .select(publicUserFields)
      .lean();

    if (!user) {
      return request.session.destroy((error) => {
        if (error) {
          console.error("Unable to clear an invalid login session:", error);
        }
        response.status(401).json({ error: "Please log in." });
      });
    }

    response.json(user);
  } catch (error) {
    console.error("Unable to restore login session:", error);
    response.status(500).json({ error: "Unable to restore login session." });
  }
});

module.exports = router;
