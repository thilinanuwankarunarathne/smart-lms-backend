export const logout = async (req, res) => {
  try {
    // If you use cookies for tokens, clear the cookie
    res.clearCookie('adminToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });

    res.status(200).json({ 
      success: true, 
      message: "Session ended successfully. Token cleared." 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error during logout" });
  }
};