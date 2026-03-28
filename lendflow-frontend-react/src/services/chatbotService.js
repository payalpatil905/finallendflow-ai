const API_BASE_URL = import.meta.env?.VITE_API_URL?.trim() || 'http://localhost:5000';

export async function sendFinancialChatMessage({ message, history = [] }) {
  const token = localStorage.getItem('token');

  const response = await fetch(`${API_BASE_URL}/api/chatbot/message`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify({ message, history })
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Failed to get chatbot response');
  }

  return data.data;
}
