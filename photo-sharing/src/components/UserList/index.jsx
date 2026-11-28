import React, { useEffect, useState } from "react";
import {
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";

import { Link as RouterLink } from "react-router-dom";
import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrent = true;

    fetchModel("/user/list")
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error("The user list response is invalid.");
        }
        if (isCurrent) setUsers(data);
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
  }, []);

  return (
    <div className="user-list">
      <Typography variant="h6" component="h2">
        Users
      </Typography>

      <Typography variant="body2" color="text.secondary">
        Select a user to view their profile.
      </Typography>

      {loading ? (
        <Typography role="status">Loading users...</Typography>
      ) : error ? (
        <Typography role="alert" color="error">
          {error}
        </Typography>
      ) : (
        <List component="nav">
          {users.map((user) => (
            <React.Fragment key={user._id}>
              <ListItem disablePadding>
                <ListItemButton
                  component={RouterLink}
                  to={`/users/${user._id}`}
                >
                  <ListItemText
                    primary={`${user.first_name} ${user.last_name}`}
                  />
                </ListItemButton>
              </ListItem>

              <Divider />
            </React.Fragment>
          ))}
        </List>
      )}
    </div>
  );
}

export default UserList;