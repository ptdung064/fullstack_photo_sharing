const express = require("express");
const app = express();
const cors = require("cors");
const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");

app.use(cors());
app.use(express.json());
app.use("/user", UserRouter);
app.use("/", PhotoRouter);
app.use("/api/user", UserRouter);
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
