import React, { useEffect, useState } from "react";
import { AppBar, Toolbar, Typography } from "@mui/material";

import { useLocation } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

const APP_OWNER_NAME = "Phạm Tiến Dũng B23DCAT064";

function TopBar() {
  const location = useLocation();
  const [pageContext, setPageContext] = useState("All Users");

  useEffect(() => {
    const userMatch = location.pathname.match(/^\/users\/([^/]+)\/?$/);
    const photosMatch = location.pathname.match(/^\/photos\/([^/]+)\/?$/);
    const match = userMatch || photosMatch;

    if (!match) {
      setPageContext("All Users");
      return undefined;
    }

    let isCurrent = true;
    const defaultContext = userMatch ? "User profile" : "User photos";
    setPageContext(defaultContext);

    fetchModel(`/user/${encodeURIComponent(match[1])}`)
      .then((user) => {
        if (isCurrent) {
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
  }, [location.pathname]);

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
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
