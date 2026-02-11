import jwt from 'jsonwebtoken';

export const verifyAdmin = (req, res, next) => {
  // Extract the token from the "Authorization: Bearer <token>" header
  const token = req.headers.authorization?.split(" ")[1];
  
  if (!token) {
    return res.status(401).json({ message: "Access Denied. No token provided." });
  }

  try {
    // Verify the token using your secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded; // Attach admin details to the request
    next(); // Move on to the actual controller function
  } catch (error) {
    res.status(403).json({ message: "Invalid or expired token." });
  }
};