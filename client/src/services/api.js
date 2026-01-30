import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true // YE SABSE ZAROORI HAI
});

export default api;