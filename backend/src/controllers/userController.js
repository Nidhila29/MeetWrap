import crypto from "node:crypto";
import bcrypt from "bcrypt";
import User from "../models/User.js";

const SALT_ROUNDS = 10;
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function formatUser(user) {
  return {
    id: user._id,
    name: user.name,
    username: user.username,
  };
}

export async function register(req, res, next) {
  try {
    const { name, username, password } = req.body ?? {};

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Name is required" });
    }

    if (typeof username !== "string" || username.trim().length < 3) {
      return res
        .status(400)
        .json({ message: "Username must be at least 3 characters" });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters" });
    }

    const normalizedUsername = username.trim().toLowerCase();
    const existingUser = await User.findOne({ username: normalizedUsername });
    if (existingUser) {
      return res.status(409).json({ message: "Username already taken" });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await User.create({
      name: name.trim(),
      username: normalizedUsername,
      password: hashedPassword,
    });

    return res.status(201).json(formatUser(user));
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Username already taken" });
    }
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { username, password } = req.body ?? {};

    if (
      typeof username !== "string" ||
      !username.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res
        .status(400)
        .json({ message: "Username and password are required" });
    }

    const normalizedUsername = username.trim().toLowerCase();
    const user = await User.findOne({ username: normalizedUsername }).select(
      "+password"
    );

    if (!user) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const tokenExpiresAt = new Date(Date.now() + TOKEN_TTL_MS);

    user.token = token;
    user.tokenExpiresAt = tokenExpiresAt;
    await user.save();

    return res.status(200).json({
      token,
      tokenExpiresAt,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res, next) {
  try {
    req.user.token = null;
    req.user.tokenExpiresAt = null;
    await req.user.save();

    return res.status(200).json({ message: "Logged out" });
  } catch (error) {
    next(error);
  }
}

export function getMe(req, res) {
  return res.status(200).json(formatUser(req.user));
}
