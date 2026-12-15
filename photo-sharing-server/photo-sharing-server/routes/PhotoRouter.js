const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const router = express.Router();
const imageDirectory = path.join(__dirname, "..", "images");
const upload = multer({
  storage: multer.diskStorage({
    destination: imageDirectory,
    filename: (request, file, callback) => {
      const extension = path.extname(file.originalname).toLowerCase();
      callback(null, `${crypto.randomUUID()}${extension}`);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (request, file, callback) => {
    if (!file.mimetype.startsWith("image/")) {
      return callback(new Error("Please upload an image file."));
    }
    callback(null, true);
  },
});

function receivePhoto(request, response, next) {
  upload.single("photo")(request, response, (error) => {
    if (error) {
      return response.status(400).json({ error: error.message });
    }
    next();
  });
}

router.post("/commentsOfPhoto/:photo_id", async (request, response) => {
  const { photo_id } = request.params;
  const commentText =
    typeof (request.body || {}).comment === "string"
      ? request.body.comment.trim()
      : "";

  if (!mongoose.Types.ObjectId.isValid(photo_id)) {
    return response.status(400).json({ error: `Invalid photo id: ${photo_id}` });
  }
  if (!commentText) {
    return response.status(400).json({ error: "Comment cannot be empty." });
  }

  try {
    const photo = await Photo.findById(photo_id);
    if (!photo) {
      return response.status(400).json({ error: "Photo not found." });
    }

    const comment = {
      comment: commentText,
      date_time: new Date(),
      user_id: request.session.userId,
    };
    photo.comments.push(comment);
    await photo.save();

    const createdComment = photo.comments[photo.comments.length - 1];
    const user = await User.findById(request.session.userId)
      .select("_id first_name last_name")
      .lean();

    response.status(201).json({
      _id: String(createdComment._id),
      comment: createdComment.comment,
      date_time: createdComment.date_time,
      user,
    });
  } catch (error) {
    console.error(`Unable to add comment to photo ${photo_id}:`, error);
    response.status(500).json({ error: "Unable to add comment." });
  }
});

router.post("/photos/new", receivePhoto, async (request, response) => {
  if (!request.file) {
    return response.status(400).json({ error: "Choose a photo to upload." });
  }

  try {
    const photo = await Photo.create({
      file_name: request.file.filename,
      date_time: new Date(),
      user_id: request.session.userId,
      comments: [],
    });

    response.status(201).json({
      _id: String(photo._id),
      user_id: String(photo.user_id),
      file_name: photo.file_name,
      date_time: photo.date_time,
      comments: [],
    });
  } catch (error) {
    try {
      await fs.promises.unlink(request.file.path);
    } catch (cleanupError) {
      console.error("Unable to remove a photo upload after save failure:", cleanupError);
    }
    console.error("Unable to save uploaded photo:", error);
    response.status(500).json({ error: "Unable to save uploaded photo." });
  }
});

router.get("/photosOfUser/:id", async (request, response) => {
  const { id } = request.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ error: `Invalid user id: ${id}` });
  }

  try {
    const [user, photos] = await Promise.all([
      User.findById(id).select("_id").lean(),
      Photo.find({ user_id: id })
        .select("_id user_id comments file_name date_time")
        .lean(),
    ]);

    if (!user) {
      return response.status(400).json({ error: `User not found: ${id}` });
    }

    const commenterIds = [
      ...new Set(
        photos.flatMap((photo) =>
          photo.comments.map((comment) => String(comment.user_id))
        )
      ),
    ];
    const commenters = await User.find({ _id: { $in: commenterIds } })
      .select("_id first_name last_name")
      .lean();
    const commentersById = new Map(
      commenters.map((commenter) => [String(commenter._id), commenter])
    );

    const responsePhotos = photos.map((photo) => ({
      _id: String(photo._id),
      user_id: String(photo.user_id),
      file_name: photo.file_name,
      date_time: photo.date_time,
      comments: photo.comments.map((comment) => {
        const commenter = commentersById.get(String(comment.user_id));
        if (!commenter) {
          throw new Error(
            `Comment ${comment._id} refers to missing user ${comment.user_id}`
          );
        }

        return {
          _id: String(comment._id),
          comment: comment.comment,
          date_time: comment.date_time,
          user: {
            _id: String(commenter._id),
            first_name: commenter.first_name,
            last_name: commenter.last_name,
          },
        };
      }),
    }));

    response.json(responsePhotos);
  } catch (error) {
    console.error(`Unable to fetch photos for user ${id}:`, error);
    response.status(500).json({ error: "Unable to fetch user photos." });
  }
});

module.exports = router;
