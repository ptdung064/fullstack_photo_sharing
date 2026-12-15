import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardMedia,
  Divider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Link, useParams } from "react-router-dom";

import "./styles.css";
import fetchModel, { API_BASE_URL } from "../../lib/fetchModelData";
import { useAuth } from "../../context/AuthContext";
import kenobi1 from "../../images/kenobi1.jpg";
import kenobi2 from "../../images/kenobi2.jpg";
import kenobi3 from "../../images/kenobi3.jpg";
import kenobi4 from "../../images/kenobi4.jpg";
import ludgate1 from "../../images/ludgate1.jpg";
import malcolm1 from "../../images/malcolm1.jpg";
import malcolm2 from "../../images/malcolm2.jpg";
import ouster from "../../images/ouster.jpg";
import ripley1 from "../../images/ripley1.jpg";
import ripley2 from "../../images/ripley2.jpg";
import took1 from "../../images/took1.jpg";
import took2 from "../../images/took2.jpg";

const photoImages = {
  "kenobi1.jpg": kenobi1,
  "kenobi2.jpg": kenobi2,
  "kenobi3.jpg": kenobi3,
  "kenobi4.jpg": kenobi4,
  "ludgate1.jpg": ludgate1,
  "malcolm1.jpg": malcolm1,
  "malcolm2.jpg": malcolm2,
  "ouster.jpg": ouster,
  "ripley1.jpg": ripley1,
  "ripley2.jpg": ripley2,
  "took1.jpg": took1,
  "took2.jpg": took2,
};

function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Ngày giờ không hợp lệ: ${value}`);
  }

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function UserPhotos() {
  const { userId } = useParams();
  const { user: loggedInUser } = useAuth();
  const [user, setUser] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [commentText, setCommentText] = useState({});
  const [commentError, setCommentError] = useState("");
  const [submittingPhotoId, setSubmittingPhotoId] = useState("");

  useEffect(() => {
    let isCurrent = true;
    setUser(null);
    setPhotos([]);
    setError("");
    setLoading(true);

    Promise.all([
      fetchModel(`/user/${encodeURIComponent(userId)}`),
      fetchModel(`/photosOfUser/${encodeURIComponent(userId)}`),
    ])
      .then(([userData, photoData]) => {
        if (!Array.isArray(photoData)) {
          throw new Error("The user photos response is invalid.");
        }
        if (isCurrent) {
          setUser(userData);
          setPhotos(photoData);
        }
      })
      .catch((requestError) => {
        if (isCurrent) setError(requestError.message);
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [userId]);

  async function handleCommentSubmit(event, photoId) {
    event.preventDefault();
    const text = (commentText[photoId] || "").trim();
    if (!text) {
      setCommentError("Comment cannot be empty.");
      return;
    }

    setCommentError("");
    setSubmittingPhotoId(photoId);
    try {
      const newComment = await fetchModel(
        `/commentsOfPhoto/${encodeURIComponent(photoId)}`,
        { method: "POST", body: { comment: text } }
      );
      setPhotos((currentPhotos) =>
        currentPhotos.map((photo) =>
          photo._id === photoId
            ? { ...photo, comments: [...photo.comments, newComment] }
            : photo
        )
      );
      setCommentText((current) => ({ ...current, [photoId]: "" }));
    } catch (requestError) {
      setCommentError(requestError.message);
    } finally {
      setSubmittingPhotoId("");
    }
  }

  if (loading) {
    return <Typography role="status">Loading photos...</Typography>;
  }

  if (error || !user) {
    return (
      <Typography role="alert" color="error">
        {error || "Không tìm thấy người dùng."}
      </Typography>
    );
  }

  return (
    <Stack className="user-photos" spacing={2}>
      <Typography variant="h4" component="h1">
        Ảnh của {user.first_name} {user.last_name}
      </Typography>
      {photos.length === 0 ? (
        <Typography>Người dùng này chưa có ảnh.</Typography>
      ) : (
        photos.map((photo) => (
          <Card key={photo._id} variant="outlined">
            <CardMedia
              component="img"
              image={
                photoImages[photo.file_name] ||
                `${API_BASE_URL}/images/${encodeURIComponent(photo.file_name)}`
              }
              alt={`Ảnh ${photo.file_name}`}
              className="user-photo-image"
            />
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Đăng lúc: {formatDateTime(photo.date_time)}
              </Typography>

              <Typography variant="h6" component="h2" sx={{ mt: 2 }}>
                Bình luận
              </Typography>
              {photo.comments?.length ? (
                <Stack divider={<Divider flexItem />} spacing={1}>
                  {photo.comments.map((comment) => (
                    <div key={comment._id} className="photo-comment">
                      <Typography variant="body2" color="text.secondary">
                        {formatDateTime(comment.date_time)}
                      </Typography>
                      <Typography>
                        <Link to={`/users/${comment.user._id}`}>
                          {comment.user.first_name} {comment.user.last_name}
                        </Link>
                        {": "}
                        {comment.comment}
                      </Typography>
                    </div>
                  ))}
                </Stack>
              ) : (
                <Typography variant="body2">
                  Chưa có bình luận cho ảnh này.
                </Typography>
              )}
              {commentError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {commentError}
                </Alert>
              )}
              <Stack
                component="form"
                onSubmit={(event) => handleCommentSubmit(event, photo._id)}
                spacing={1}
                sx={{ mt: 2 }}
              >
                <TextField
                  label={`Add a comment as ${loggedInUser.first_name}`}
                  value={commentText[photo._id] || ""}
                  onChange={(event) =>
                    setCommentText((current) => ({
                      ...current,
                      [photo._id]: event.target.value,
                    }))
                  }
                  multiline
                  minRows={2}
                  required
                />
                <Button
                  type="submit"
                  variant="contained"
                  disabled={submittingPhotoId === photo._id}
                  sx={{ alignSelf: "flex-start" }}
                >
                  {submittingPhotoId === photo._id
                    ? "Posting..."
                    : "Post comment"}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        ))
      )}
    </Stack>
  );
}

export default UserPhotos;
