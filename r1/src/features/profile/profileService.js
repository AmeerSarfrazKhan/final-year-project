import axios from 'axios';

const API_URL = 'http://localhost:5000/api/candidate/';

const getUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

const getProfile = async (userId) => {
  const id = userId || getUser()?.userId;
  if (!id) throw new Error("User session expired. Please log in again.");
  
  const response = await axios.get(`${API_URL}profile/${id}`);
  return response.data;
};

const savePersonal = async (personalData) => {
  const user = getUser();
  if (!user) throw new Error("Authentication error.");

  const payload = { ...personalData, userId: user.userId };
  const response = await axios.post(`${API_URL}personal`, payload);
  return response.data;
};

const addEducation = async (educationData) => {
  const user = getUser();
  const payload = { ...educationData, userId: user.userId };
  const response = await axios.post(`${API_URL}education`, payload);
  return response.data; 
};

const addExperience = async (experienceData) => {
  const user = getUser();
  const payload = { ...experienceData, userId: user.userId };
  const response = await axios.post(`${API_URL}experience`, payload);
  return response.data;
};

const addSkill = async (skillName) => {
  const user = getUser();
  const payload = { skills: [skillName], userId: user.userId };
  const response = await axios.post(`${API_URL}skills`, payload);
  return response.data;
};

const deleteEducation = async (id) => {
  const response = await axios.delete(`${API_URL}education/${id}`);
  return response.data;
};

const deleteExperience = async (id) => {
  const response = await axios.delete(`${API_URL}experience/${id}`);
  return response.data;
};

const deleteSkill = async (skillName) => {
  const user = getUser();
  const payload = { skill_name: skillName, userId: user.userId };
  const response = await axios.delete(`${API_URL}skill`, { data: payload });
  return response.data;
};

const profileService = {
  getProfile,
  savePersonal,
  addEducation,
  deleteEducation,
  addExperience,
  deleteExperience,
  addSkill,
  deleteSkill,
};

export default profileService;