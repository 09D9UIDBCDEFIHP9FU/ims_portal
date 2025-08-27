// lib/api-service.ts

import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api'; 

export const loginOrSignupUser = async (email: string, password: string) => {
  console.log("DEBUG(ApiService): loginOrSignupUser function started."); // Debug Log 12
  console.log("DEBUG(ApiService): Making POST request to:", `${API_BASE_URL}/auth/login`, "with data:", { email, password }); // Debug Log 13

  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      email,
      password,
    });
    console.log("DEBUG(ApiService): Received successful response:", response.data); // Debug Log 14
    return response.data; 
  } catch (error: any) {
    console.error('DEBUG(ApiService): Authentication process failed:', error.response?.data || error.message); // Debug Log 15
    throw new Error(error.response?.data?.message || 'Authentication failed. Please try again.');
  } finally {
    console.log("DEBUG(ApiService): loginOrSignupUser function finished."); // Debug Log 16
  }
};
