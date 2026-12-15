function requireLogin(request, response, next) {
  const publicPostPaths = ["/user", "/api/user"];
  const isPublicRegistration =
    request.method === "POST" && publicPostPaths.includes(request.path);

  if (
    request.session.userId ||
    isPublicRegistration ||
    request.path === "/admin/login" ||
    request.path === "/admin/logout" ||
    request.path === "/admin/session"
  ) {
    return next();
  }

  return response.status(401).json({ error: "Please log in." });
}

module.exports = requireLogin;
