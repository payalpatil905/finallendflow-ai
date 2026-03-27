// Frontend service for making loan analysis API requests
const API_BASE_URL = import.meta.env?.VITE_API_URL?.trim() || "http://localhost:5000";
const LOAN_ANALYSIS_ENDPOINT = "/api/risk/analyze";

const MIN_CREDIT_SCORE = 300;
const MAX_CREDIT_SCORE = 850;

/**
 * Sends form payload to the risk analysis backend.
 * Throws an Error when network or backend response is invalid.
 */
export async function analyzeLoanApplication(payload) {
  const url = `${API_BASE_URL}${LOAN_ANALYSIS_ENDPOINT}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    const message = `Risk analysis request failed with status ${response.status}${body ? `: ${body}` : ""}`;
    throw new Error(message);
  }

  const data = await response.json();
  return data;
}

export { MIN_CREDIT_SCORE, MAX_CREDIT_SCORE };
