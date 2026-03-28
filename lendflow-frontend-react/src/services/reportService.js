const API_BASE_URL = import.meta.env?.VITE_API_URL?.trim() || 'http://localhost:5000';

async function parseJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export async function fetchReportSummary(token, search = '') {
  const query = search ? `?search=${encodeURIComponent(search)}` : '';
  const response = await fetch(`${API_BASE_URL}/api/reports${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await parseJson(response);
  return data.data;
}

export async function fetchLoanReport(token, loanId) {
  const response = await fetch(`${API_BASE_URL}/api/reports/${loanId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await parseJson(response);
  return data.data;
}

export async function downloadLoanReportPdf(token, loanId) {
  const response = await fetch(`${API_BASE_URL}/api/reports/${loanId}/pdf`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(text || 'Unable to download PDF report');
  }

  return response.blob();
}
