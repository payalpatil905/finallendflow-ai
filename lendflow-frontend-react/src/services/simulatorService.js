const API_BASE_URL = import.meta.env?.VITE_API_URL?.trim() || 'http://localhost:5000';

async function parseJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw new Error(data.error || 'Request failed');
  }
  return data.data;
}

export async function simulateDebtPayoff(token, payload) {
  const response = await fetch(`${API_BASE_URL}/api/simulator/debt-payoff`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return parseJson(response);
}

export async function simulateWhatIf(token, payload) {
  const response = await fetch(`${API_BASE_URL}/api/simulator/what-if`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return parseJson(response);
}

export async function simulateEligibility(token, payload) {
  const response = await fetch(`${API_BASE_URL}/api/simulator/eligibility`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return parseJson(response);
}

export async function simulateEmi(token, payload) {
  const response = await fetch(`${API_BASE_URL}/api/simulator/emi`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return parseJson(response);
}
