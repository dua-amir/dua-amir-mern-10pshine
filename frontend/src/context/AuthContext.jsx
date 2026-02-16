import React, { createContext, useContext, useState, useEffect } from "react";
import authService from "../services/authService";
import { getUser, getToken } from "../utils/authHelpers";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Helper function to get user avatar
  const getUserAvatar = (user) => {
    if (user?.profileImage) {
      // If it's already a full URL, return it
      if (user.profileImage.startsWith("http")) {
        return user.profileImage;
      }
      // Construct URL for uploaded images
      return `http://localhost:5000/uploads/${user.profileImage}`;
    }
    return "/assets/default-avatar.webp";
  };

  useEffect(() => {
    // Check if user is already logged in
    const initializeAuth = async () => {
      const token = getToken();
      const storedUser = getUser();

      if (token && storedUser) {
        try {
          // Verify token is still valid
          const response = await authService.getCurrentUser();
          setUser(response.user || storedUser);
          setIsAuthenticated(true);
        } catch (error) {
          // Token is invalid, clear storage
          authService.logout();
          setUser(null);
          setIsAuthenticated(false);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    setUser(data.user);
    setIsAuthenticated(true);
    return data;
  };

  const signup = async (userData) => {
    const data = await authService.signup(userData);
    // Auto-login after signup if token is returned
    if (data.token) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setUser(data.user);
      setIsAuthenticated(true);
    }
    return data;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  };

  const updateProfile = async (profileData) => {
    try {
      const data = await authService.updateProfile(profileData);
      setUser(data.user);
      localStorage.setItem("user", JSON.stringify(data.user));
      return data;
    } catch (error) {
      throw error;
    }
  };

  const updateProfileImage = async (imageFile) => {
    try {
      const formData = new FormData();
      formData.append("profileImage", imageFile);
      const data = await authService.updateProfileImage(formData);
      setUser(data.user);
      localStorage.setItem("user", JSON.stringify(data.user));
      return data;
    } catch (error) {
      throw error;
    }
  };

  const changePassword = async (passwordData) => {
    try {
      const data = await authService.changePassword(passwordData);
      return data;
    } catch (error) {
      throw error;
    }
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    signup,
    logout,
    updateUser,
    updateProfile,
    updateProfileImage,
    changePassword,
    getUserAvatar,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
