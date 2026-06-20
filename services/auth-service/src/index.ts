import { createApp } from "../../../packages/shared/src/http";

const app = createApp("auth-service");
const PORT = Number(process.env.AUTH_SERVICE_PORT || 4001);

app.post("/login", (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ message: "email and password are required" });
  }

  const token = Buffer.from(JSON.stringify({ email, role: "admin", issuedAt: Date.now() })).toString("base64");

  return res.json({
    accessToken: token,
    user: {
      id: "demo-user-1",
      email,
      name: "Demo User",
      role: "admin"
    }
  });
});

app.get("/validate", (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.replace("Bearer ", "");

  if (!token) return res.status(401).json({ valid: false });

  try {
    const decoded = JSON.parse(Buffer.from(token, "base64").toString("utf-8"));
    return res.json({ valid: true, user: decoded });
  } catch {
    return res.status(401).json({ valid: false });
  }
});

app.listen(PORT, () => {
  console.log(`auth-service running on http://localhost:${PORT}`);
});
