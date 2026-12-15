const express = require("express");
const app = express();
const cors = require("cors");
const session = require("express-session");
const path = require("path");
const dbConnect = require("./db/dbConnect");
const AdminRouter = require("./routes/AdminRouter");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const requireLogin = require("./middleware/requireLogin");

if (process.env.NODE_ENV === "production" && !process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET must be set in production.");
}

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(
  session({
    name: "photo.sid",
    secret: process.env.SESSION_SECRET || "local-photo-sharing-session-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);
app.use("/images", express.static(path.join(__dirname, "images")));
app.use("/admin", AdminRouter);
app.use(requireLogin);
app.use("/user", UserRouter);
app.use("/api/user", UserRouter);
app.use("/", PhotoRouter);
app.use("/api/photo", PhotoRouter);

app.get("/", (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

async function startServer() {
  await dbConnect();
  const port = process.env.PORT || 8081;
  app.listen(port, () => {
    console.log(`server listening on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error("Unable to start the photo-sharing API:", error);
  process.exitCode = 1;
});
