import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api/tasks';

// Get all tasks
export const getTasks = async (token) => {
  const response = await axios.get(BASE_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  console.log(token)
  return response.data;
};

// Get task by taskId
export const getTaskByTaskId = async (taskId, token) => {
  const response = await axios.get(`${BASE_URL}/${taskId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// Create task
export const createTask = async (task, token) => {
  const response = await axios.post(BASE_URL, task, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// Update task
export const updateTask = async (taskId, task, token) => {
  const response = await axios.put(`${BASE_URL}/${taskId}`, task, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// Delete task
export const deleteTask = async (taskId, token) => {
  const response = await axios.delete(`${BASE_URL}/${taskId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};