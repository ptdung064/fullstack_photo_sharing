import React, { useEffect, useState } from "react";
import { Button, Divider, Typography } from "@mui/material";
import { Link as RouterLink, useParams } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function UserDetail() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrent = true;
    setUser(null);
    setError("");
    setLoading(true);

    fetchModel(`/user/${encodeURIComponent(userId)}`)
      .then((data) => {
        if (isCurrent) setUser(data);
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

  if (loading) {
    return <Typography role="status">Loading user...</Typography>;
  }

  if (error || !user) {
    return (
      <Typography role="alert" color="error">
        {error || "User not found."}
      </Typography>
    );
  }

  return (
    <div className="user-detail">
      <Typography variant="h4" component="h1">
        {user.first_name} {user.last_name}
      </Typography>

      <Divider sx={{ my: 2 }} />

      <Typography>
        <strong>Location:</strong> {user.location}
      </Typography>

      <Typography sx={{ mt: 1 }}>
        <strong>Occupation:</strong> {user.occupation}
      </Typography>

      <Typography variant="h6" sx={{ mt: 3 }}>
        About
      </Typography>

      <Typography sx={{ mt: 1 }}>{user.description}</Typography>

      <Button
        component={RouterLink}
        to={`/photos/${user._id}`}
        variant="contained"
        sx={{ mt: 3 }}
      >
        View {user.first_name}'s photos
      </Button>
    </div>
  );
}

export default UserDetail;
