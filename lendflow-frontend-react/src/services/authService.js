const API_BASE_URL = import.meta.env?.VITE_API_URL?.trim() || "http://localhost:5000";

export const loginCall = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Login failed');
  }
  
  return data; // { success: true, token }
};

export const registerCall = async (name, email, password) => {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, role: 'user' })
  });
  
  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Registration failed');
  }
  
  return data;
};

export const getMe = async (token) => {
  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    headers: { 
      'Authorization': `Bearer ${token}` 
    }
  });
  const data = await response.json();
  return data.data; // user object
};
