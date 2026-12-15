const mongoose = require("mongoose");
require("dotenv").config();

const models = require("../modelData/models.js");

const User = require("../db/userModel.js");
const Photo = require("../db/photoModel.js");
const SchemaInfo = require("../db/schemaInfo.js");
const { hashPassword } = require("../lib/password.js");

const versionString = "2.0";

async function dbLoad() {
  try {
    if (!process.env.DB_URL) {
      throw new Error("DB_URL is not set. Add your MongoDB connection string to .env.");
    }

    await mongoose.connect(process.env.DB_URL);
    console.log("Successfully connected to MongoDB Atlas!");
    await User.deleteMany({});
    await Photo.deleteMany({});
    await SchemaInfo.deleteMany({});

    const userModels = models.userListModel();
    const mapFakeId2RealId = {};
    for (const user of userModels) {
      const userObj = new User({
        login_name: user.first_name.toLowerCase(),
        password: hashPassword("password123"),
        first_name: user.first_name,
        last_name: user.last_name,
        location: user.location,
        description: user.description,
        occupation: user.occupation,
      });
      await userObj.save();
      mapFakeId2RealId[user._id] = userObj._id;
      user.objectID = userObj._id;
      console.log(
        "Adding user:",
        user.first_name + " " + user.last_name,
        " with ID ",
        user.objectID
      );
    }
    const photoModels = [];
    const userIDs = Object.keys(mapFakeId2RealId);
    userIDs.forEach(function (id) {
      photoModels.push(...models.photoOfUserModel(id));
    });
    for (const photo of photoModels) {
      const photoObj = await Photo.create({
        file_name: photo.file_name,
        date_time: photo.date_time,
        user_id: mapFakeId2RealId[photo.user_id],
      });
      photo.objectID = photoObj._id;
      if (photo.comments) {
        photo.comments.forEach(function (comment) {
          photoObj.comments = photoObj.comments.concat([
            {
              comment: comment.comment,
              date_time: comment.date_time,
              user_id: comment.user.objectID,
            },
          ]);
          console.log(
            "Adding comment of length %d by user %s to photo %s",
            comment.comment.length,
            comment.user.objectID,
            photo.file_name
          );
        });
      }
      await photoObj.save();
      console.log(
        "Adding photo:",
        photo.file_name,
        " of user ID ",
        photoObj.user_id
      );
    }

    const schemaInfo = await SchemaInfo.create({
      version: versionString,
    });
    console.log("SchemaInfo object created with version ", schemaInfo.version);
  } catch (error) {
    console.error("Unable to load the photo-sharing database:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

dbLoad();
