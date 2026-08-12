```javascript
const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

// On Render, set DATA_DIR=/var/data so uploads survive restarts/deploys.
// Locally it defaults to ./data.
const dataDir = process.env.DATA_DIR || path.join(__dirname, "data");

const publicDir = path.join(__dirname, "public");
const uploadDir = path.join(dataDir, "uploads");
const dataFile = path.join(dataDir, "works.json");
const passwordFile = path.join(dataDir, "admin-password.json");

const initialPassword =
  process.env.ADMIN_PASSWORD || "CHANGE_THIS_PASSWORD";

// Make sure required directories exist.
fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(uploadDir, { recursive: true });

// Create initial data files if they don't exist.
if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, "[]");
}

if (!fs.existsSync(passwordFile)) {
  fs.writeFileSync(
    passwordFile,
    JSON.stringify({ password: initialPassword })
  );
}

const getAdminPassword = () =>
  JSON.parse(fs.readFileSync(passwordFile, "utf8")).password;

app.use(express.json());
app.use(express.static(publicDir));
app.use("/uploads", express.static(uploadDir));

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (_, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, crypto.randomUUID() + ext);
    },
  }),
  limits: {
    fileSize: 100 * 1024 * 1024,
  },
});

const readWorks = () =>
  JSON.parse(fs.readFileSync(dataFile, "utf8"));

const saveWorks = (data) =>
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));

const sessions = new Set();

app.post("/api/login", (req, res) => {
  if (req.body.password !== getAdminPassword()) {
    return res.status(401).json({
      error: "Incorrect password.",
    });
  }

  const token = crypto.randomBytes(32).toString("hex");
  sessions.add(token);

  res.json({ token });
});

function auth(req, res, next) {
  const token = (req.headers.authorization || "").replace(
    "Bearer ",
    ""
  );

  if (!sessions.has(token)) {
    return res.status(401).json({
      error: "Unauthorized.",
    });
  }

  next();
}

app.post("/api/change-password", auth, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      error: "Enter both passwords.",
    });
  }

  if (currentPassword !== getAdminPassword()) {
    return res.status(401).json({
      error: "Current password is incorrect.",
    });
  }

  if (String(newPassword).length < 8) {
    return res.status(400).json({
      error: "New password must be at least 8 characters.",
    });
  }

  fs.writeFileSync(
    passwordFile,
    JSON.stringify({
      password: String(newPassword),
    })
  );

  res.json({ ok: true });
});

app.get("/api/works", (_, res) => {
  res.json(
    readWorks().sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    )
  );
});

app.post(
  "/api/works",
  auth,
  upload.single("media"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        error: "Please choose a video or image.",
      });
    }

    const type = req.file.mimetype.startsWith("video/")
      ? "video"
      : "image";

    const work = {
      id: crypto.randomUUID(),
      title: req.body.title || "Untitled Project",
      category: req.body.category || "PROJECT",
      description: req.body.description || "",
      type,
      url: "/uploads/" + req.file.filename,
      createdAt: new Date().toISOString(),
    };

    const works = readWorks();
    works.push(work);
    saveWorks(works);

    res.json(work);
  }
);

app.delete("/api/works/:id", auth, (req, res) => {
  const works = readWorks();
  const item = works.find(
    (w) => w.id === req.params.id
  );

  if (!item) {
    return res.status(404).json({
      error: "Not found.",
    });
  }

  // Uploaded files are stored in uploadDir, not publicDir.
  const filename = path.basename(item.url);
  const file = path.join(uploadDir, filename);

  if (fs.existsSync(file)) {
    fs.unlinkSync(file);
  }

  saveWorks(
    works.filter((w) => w.id !== req.params.id)
  );

  res.json({ ok: true });
});

app.get("/healthz", (_, res) => {
  res.json({
    ok: true,
    service: "FHN GRAPHIX",
  });
});

app.listen(PORT, () => {
  console.log(
    `FHN GRAPHIX running on http://localhost:${PORT}`
  );
});
```
