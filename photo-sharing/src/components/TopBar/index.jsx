import React, { useEffect, useState } from "react";
import {
  Alert,
  AppBar,
  Button,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";

import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";
import { useAuth } from "../../context/AuthContext";

const APP_OWNER_NAME = "Phạm Tiến Dũng B23DCAT064";

function TopBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [pageContext, setPageContext] = useState("All Users");
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    const userMatch = location.pathname.match(/^\/users\/([^/]+)\/?$/);
    const photosMatch = location.pathname.match(/^\/photos\/([^/]+)\/?$/);
    const match = userMatch || photosMatch;

    if (!match) {
      setPageContext(
        location.pathname === "/login" || location.pathname === "/register"
          ? "Please Login"
          : location.pathname === "/photos/new"
            ? "Add a photo"
            : "All Users"
      );
      return undefined;
    }

    if (!user || match[1] === user._id) {
      if (user) {
        const name = `${user.first_name} ${user.last_name}`;
        setPageContext(userMatch ? name : `Photos of ${name}`);
      } else {
        setPageContext(userMatch ? "User profile" : "User photos");
      }
      return undefined;
    }

    let isCurrent = true;
    const defaultContext = userMatch ? "User profile" : "User photos";
    setPageContext(defaultContext);

    fetchModel(`/user/${encodeURIComponent(match[1])}`)
      .then((user) => {
        if (isCurrent) {
          if (!user) {
            setPageContext(defaultContext);
            return;
          }
          const name = `${user.first_name} ${user.last_name}`;
          setPageContext(userMatch ? name : `Photos of ${name}`);
        }
      })
      .catch((error) => {
        if (isCurrent) {
          console.error("Unable to load the top bar user context:", error);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [location.pathname, user]);

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(error.message);
    }
  }

  return (
    <AppBar position="absolute" className="topbar-appBar">
      <Toolbar
        sx={{
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <Typography variant="h6">{APP_OWNER_NAME}</Typography>

        <Typography variant="body1">{pageContext}</Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="body2">
            {user ? `Hi ${user.first_name}` : "Please Login"}
          </Typography>
          {user ? (
            <>
              <Button
                component={RouterLink}
                to="/photos/new"
                color="inherit"
                size="small"
              >
                Add Photo
              </Button>
              <Button
                onClick={handleLogout}
                color="inherit"
                size="small"
              >
                Logout
              </Button>
            </>
          ) : null}
        </Stack>
      </Toolbar>
      {logoutError && (
        <Alert severity="error" onClose={() => setLogoutError("")}>
          {logoutError}
        </Alert>
      )}
    </AppBar>
  );
}

export default TopBar;
