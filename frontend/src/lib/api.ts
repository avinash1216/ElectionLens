const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081";

async function fetchAPI(endpoint: string) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

async function postAPI(endpoint: string, body: object) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

// Election endpoints
export async function getYears(): Promise<{ years: number[] }> {
  return fetchAPI("/api/elections/years");
}

export async function getSummary(year: number) {
  return fetchAPI(`/api/elections/summary?year=${year}`);
}

export async function getStates(year: number) {
  return fetchAPI(`/api/elections/states?year=${year}`);
}

export async function getStateDetail(state: string, year: number) {
  return fetchAPI(`/api/elections/state/${encodeURIComponent(state)}?year=${year}`);
}

export async function getPartyPerformance(party: string) {
  return fetchAPI(`/api/elections/party/${encodeURIComponent(party)}`);
}

export async function getTrends() {
  return fetchAPI("/api/elections/trends");
}

export async function getTopMargins(year: number, limit: number = 10) {
  return fetchAPI(`/api/elections/top-margins?year=${year}&limit=${limit}`);
}

export async function getSeatDistribution(year: number) {
  return fetchAPI(`/api/elections/seat-distribution?year=${year}`);
}

export async function getVoteShare(year: number) {
  return fetchAPI(`/api/elections/vote-share?year=${year}`);
}

// AI endpoints
export async function chatWithAI(question: string, year?: number) {
  return postAPI("/api/ai/chat", { question, year });
}
