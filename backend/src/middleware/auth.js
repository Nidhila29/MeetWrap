import User from "../models/User.js";

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Missing or invalid authorization header" });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({ message: "Missing token" });
    }

    const user = await User.findOne({ token });
    if (!user) {
      return res.status(401).json({ message: "Invalid token" });
    }

    if (!user.tokenExpiresAt || user.tokenExpiresAt <= new Date()) {
      return res.status(401).json({ message: "Token expired" });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
