const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function accountResponse(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}

function tokenFor(user) {
  return jwt.sign({ sub: user._id }, process.env.JWT_SECRET, { expiresIn: "8h" });
}

async function register(req, res) {
  const { name, password } = req.body;
  const email = req.body.email.trim().toLowerCase();

  if (await User.exists({ email })) {
    const error = new Error("An account with this email already exists.");
    error.statusCode = 409;
    throw error;
  }

  // Preserve first-user admin assignment for the existing development flow.
  const isFirstUser = (await User.countDocuments()) === 0;
  const passwordHash = await bcrypt.hash(password, 12);
  let user;
  try {
    user = await User.create({
      name,
      email,
      passwordHash,
      role: isFirstUser ? "admin" : "viewer"
    });
  } catch (error) {
    if (error.code === 11000) {
      const duplicate = new Error("An account with this email already exists.");
      duplicate.statusCode = 409;
      throw duplicate;
    }
    throw error;
  }

  res.status(201).json({ token: tokenFor(user), user: accountResponse(user) });
}

async function login(req, res) {
  const email = req.body.email.trim().toLowerCase();
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
    const error = new Error("Email or password is incorrect.");
    error.statusCode = 401;
    throw error;
  }
  res.json({ token: tokenFor(user), user: accountResponse(user) });
}

function me(req, res) {
  res.json({ user: req.user });
}

module.exports = { register, login, me };
