import "./App.css";

import React from "react";
import { Grid, Paper, Typography } from "@mui/material";

import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import LoginRegister from "./components/LoginRegister";
import PhotoUpload from "./components/PhotoUpload";
import { AuthProvider, useAuth } from "./context/AuthContext";

function PhotoSharingApp() {
  const { user, loading } = useAuth();
  const location = useLocation();

  return (
    <div>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TopBar />
        </Grid>
        <div className="main-topbar-buffer" />
        <Grid item sm={3}>
          <Paper className="main-grid-item">{user && <UserList />}</Paper>
        </Grid>
        <Grid item sm={9}>
          <Paper className="main-grid-item">
            {loading ? (
              <Typography role="status">Checking login...</Typography>
            ) : (
              <Routes>
                <Route
                  path="/login"
                  element={
                    user ? (
                      <Navigate to={`/users/${user._id}`} replace />
                    ) : (
                      <LoginRegister key="login" mode="login" />
                    )
                  }
                />
                <Route
                  path="/register"
                  element={
                    user ? (
                      <Navigate to={`/users/${user._id}`} replace />
                    ) : (
                      <LoginRegister key="register" mode="register" />
                    )
                  }
                />
                <Route
                  path="/users/:userId"
                  element={
                    user ? (
                      <UserDetail />
                    ) : (
                      <Navigate to="/login" replace state={{ from: location }} />
                    )
                  }
                />
                <Route
                  path="/photos/new"
                  element={
                    user ? (
                      <PhotoUpload />
                    ) : (
                      <Navigate to="/login" replace state={{ from: location }} />
                    )
                  }
                />
                <Route
                  path="/photos/:userId"
                  element={
                    user ? (
                      <UserPhotos />
                    ) : (
                      <Navigate to="/login" replace state={{ from: location }} />
                    )
                  }
                />
                <Route
                  path="/users"
                  element={
                    user ? (
                      <Navigate to={`/users/${user._id}`} replace />
                    ) : (
                      <Navigate to="/login" replace />
                    )
                  }
                />
                <Route
                  path="/"
                  element={
                    user ? (
                      <Navigate to={`/users/${user._id}`} replace />
                    ) : (
                      <Navigate to="/login" replace />
                    )
                  }
                />
                <Route
                  path="*"
                  element={<Navigate to={user ? "/" : "/login"} replace />}
                />
              </Routes>
            )}
          </Paper>
        </Grid>
      </Grid>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <PhotoSharingApp />
      </AuthProvider>
    </Router>
  );
}

export default App;
