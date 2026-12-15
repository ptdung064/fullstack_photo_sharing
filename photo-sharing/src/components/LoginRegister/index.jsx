import React, { useState } from "react";
import { Alert, Button, Paper, Stack, TextField, Typography } from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

const emptyRegistration = {
  login_name: "",
  password: "",
  confirmPassword: "",
  first_name: "",
  last_name: "",
  location: "",
  description: "",
  occupation: "",
};

function LoginRegister({ mode }) {
  const { login, error: sessionError } = useAuth();
  const navigate = useNavigate();
  const isRegisterPage = mode === "register";
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [registration, setRegistration] = useState(emptyRegistration);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);

    try {
      const user = await login({
        login_name: loginName,
        password: loginPassword,
      });
      navigate(`/users/${user._id}`, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function updateRegistration(event) {
    const { name, value } = event.target;
    setRegistration((current) => ({ ...current, [name]: value }));
  }

  async function handleRegistration(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (registration.password !== registration.confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const { confirmPassword, ...newUser } = registration;
      await fetchModel("/user", { method: "POST", body: newUser });
      setRegistration(emptyRegistration);
      setMessage("Account created. You can now log in.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Stack className="login-register" spacing={3}>
      <Typography variant="h4" component="h1">
        {isRegisterPage ? "Create an account" : "Login"}
      </Typography>

      {sessionError && <Alert severity="error">{sessionError}</Alert>}
      {error && <Alert severity="error">{error}</Alert>}
      {message && <Alert severity="success">{message}</Alert>}

      {isRegisterPage ? (
        <Paper
          component="form"
          onSubmit={handleRegistration}
          className="register-form"
        >
          <Stack spacing={2}>
            <TextField
              label="Login name"
              name="login_name"
              autoComplete="username"
              value={registration.login_name}
              onChange={updateRegistration}
              required
            />
            <TextField
              label="Password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={registration.password}
              onChange={updateRegistration}
              required
            />
            <TextField
              label="Confirm password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={registration.confirmPassword}
              onChange={updateRegistration}
              required
            />
            <TextField
              label="First name"
              name="first_name"
              value={registration.first_name}
              onChange={updateRegistration}
              required
            />
            <TextField
              label="Last name"
              name="last_name"
              value={registration.last_name}
              onChange={updateRegistration}
              required
            />
            <TextField
              label="Location"
              name="location"
              value={registration.location}
              onChange={updateRegistration}
            />
            <TextField
              label="Occupation"
              name="occupation"
              value={registration.occupation}
              onChange={updateRegistration}
            />
            <TextField
              label="Description"
              name="description"
              value={registration.description}
              onChange={updateRegistration}
              multiline
              minRows={2}
            />
            <Button type="submit" variant="contained" disabled={busy}>
              Register Me
            </Button>
            <Typography variant="body2" align="center">
              Already have an account?{" "}
              <Button component={RouterLink} to="/login" size="small">
                Login
              </Button>
            </Typography>
          </Stack>
        </Paper>
      ) : (
        <Paper component="form" onSubmit={handleLogin} className="login-form">
          <Stack spacing={2}>
            <TextField
              label="Login name"
              autoComplete="username"
              value={loginName}
              onChange={(event) => setLoginName(event.target.value)}
              required
            />
            <TextField
              label="Password"
              type="password"
              autoComplete="current-password"
              value={loginPassword}
              onChange={(event) => setLoginPassword(event.target.value)}
              required
            />
            <Button type="submit" variant="contained" disabled={busy}>
              Login
            </Button>
            <Typography variant="body2" align="center">
              Don&apos;t have an account?{" "}
              <Button component={RouterLink} to="/register" size="small">
                Create one
              </Button>
            </Typography>
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}

export default LoginRegister;
