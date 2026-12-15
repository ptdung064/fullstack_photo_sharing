import React, { useState } from "react";
import { Alert, Button, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import fetchModel from "../../lib/fetchModelData";

function PhotoUpload() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!file) {
      setError("Choose an image to upload.");
      return;
    }

    const formData = new FormData();
    formData.append("photo", file);
    setBusy(true);

    try {
      await fetchModel("/photos/new", {
        method: "POST",
        body: formData,
      });
      navigate(`/photos/${user._id}`, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Stack
      component="form"
      onSubmit={handleSubmit}
      className="photo-upload"
      spacing={2}
    >
      <Typography variant="h4" component="h1">
        Add a photo
      </Typography>
      {error && <Alert severity="error">{error}</Alert>}
      <Button component="label" variant="outlined">
        Choose image
        <input
          hidden
          type="file"
          accept="image/*"
          onChange={(event) => setFile(event.target.files[0] || null)}
        />
      </Button>
      <Typography>{file ? file.name : "No image selected."}</Typography>
      <Button type="submit" variant="contained" disabled={busy}>
        {busy ? "Uploading..." : "Upload"}
      </Button>
    </Stack>
  );
}

export default PhotoUpload;
