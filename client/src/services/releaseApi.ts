import type { Release } from "../types/release";

const apiBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:4000";

type ReleaseListResponse = {
  releases: Release[];
};

type ReleaseResponse = {
  release: Release;
};

type StepsResponse = {
  steps: string[];
};

export async function fetchReleases() {
  const response = await fetch(`${apiBaseUrl}/api/releases`);
  if (!response.ok) {
    throw new Error("Failed to fetch releases");
  }

  return (await response.json()) as ReleaseListResponse;
}

export async function fetchSteps() {
  const response = await fetch(`${apiBaseUrl}/api/releases/meta/steps`);
  if (!response.ok) {
    throw new Error("Failed to fetch steps");
  }

  return (await response.json()) as StepsResponse;
}

export async function createRelease(payload: {
  name: string;
  dueDate: string;
  additionalInfo: string | null;
}) {
  const response = await fetch(`${apiBaseUrl}/api/releases`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Failed to create release");
  }

  return (await response.json()) as ReleaseResponse;
}

export async function updateReleaseInfo(releaseId: number, additionalInfo: string) {
  const response = await fetch(`${apiBaseUrl}/api/releases/${releaseId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ additionalInfo }),
  });

  if (!response.ok) {
    throw new Error("Failed to update release info");
  }

  return (await response.json()) as ReleaseResponse;
}

export async function updateReleaseSteps(releaseId: number, completedSteps: number[]) {
  const response = await fetch(`${apiBaseUrl}/api/releases/${releaseId}/steps`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completedSteps }),
  });

  if (!response.ok) {
    throw new Error("Failed to update release steps");
  }

  return (await response.json()) as ReleaseResponse;
}

export async function deleteRelease(releaseId: number) {
  const response = await fetch(`${apiBaseUrl}/api/releases/${releaseId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete release");
  }
}
