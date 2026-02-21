import axios from 'axios';

// This is the URL of your Flask backend
const API_URL = 'http://localhost:5000/api/';

// --- Real API Call for Signup ---
const register = async (userData) => {
  // Sends POST to 'http://localhost:5000/api/signup'
  const response = await axios.post(API_URL + 'signup', userData);

  // If signup is successful, automatically log the user in
  if (response.data) {
    const loginData = {
      email: userData.email,
      password: userData.password
    };
    return await login(loginData);
  }
  return response.data;
};

// --- Real API Call for Login ---
const login = async (userData) => {
  const response = await axios.post(API_URL + 'login', userData);

  // --- SAFETY CHECK: Ensure data exists before saving ---
  if (response.data && response.data.user) {
    localStorage.setItem('user', JSON.stringify(response.data.user));
    localStorage.setItem('token', JSON.stringify(response.data.token || ""));
  }
  
  return response.data;
};

// --- Logout ---
const logout = async () => {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
};

const authService = {
  register,
  login,
  logout,
};

export default authService;