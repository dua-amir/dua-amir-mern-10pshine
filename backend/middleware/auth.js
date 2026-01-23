const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
  // Get the token from the Authorization header
  const token = req.header("Authorization")?.replace("Bearer ", "");

  // If no token, return 401 Unauthorized
  if (!token) {
    return res.status(401).json({ message: "No token, authorization denied" });
  }

  try {
    // Verify the token using the secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Set the user id to the request object
    req.user = { id: decoded.id };

    // Proceed to the next middleware or route handler
    next();
  } catch (err) {
    // If token is not valid, return 401 Unauthorized
    res.status(401).json({ message: "Token is not valid" });
  }
};
