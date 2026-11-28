const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const router = express.Router();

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
