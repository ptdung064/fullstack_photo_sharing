const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  login_name: { type: String, required: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  first_name: { type: String, required: true },
  last_name: { type: String, required: true },
  location: { type: String, default: "" },
  description: { type: String, default: "" },
  occupation: { type: String, default: "" },
});

userSchema.index(
  { login_name: 1 },
  {
    unique: true,
    partialFilterExpression: { login_name: { $type: "string" } },
  }
);

module.exports = mongoose.model.Users || mongoose.model("Users", userSchema);
