import { useEffect, useMemo, useRef, useState } from "react";
import type { Release } from "../types/release";
import {
  createRelease,
  deleteRelease,
  fetchReleases,
  fetchSteps,
  updateReleaseInfo,
  updateReleaseSteps,
} from "../services/releaseApi";

function sortByDueDate(releases: Release[]) {
  return [...releases].sort((a, b) => {
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });
}

export function useReleases() {
  const [releases, setReleases] = useState<Release[]>([]);
  const [steps, setSteps] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isSavingInfo, setIsSavingInfo] = useState(false);
  const [isServerWaking, setIsServerWaking] = useState(false);
  const [error, setError] = useState("");
  const pendingRequestCount = useRef(0);
  const wakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const selectedRelease = useMemo(
    () => releases.find((release) => release.id === selectedId) ?? null,
    [releases, selectedId],
  );

  async function runWithWakeLoader<T>(operation: () => Promise<T>) {
    pendingRequestCount.current += 1;

    if (!wakeTimerRef.current) {
      wakeTimerRef.current = setTimeout(() => {
        setIsServerWaking(true);
      }, 600);
    }

    try {
      return await operation();
    } finally {
      pendingRequestCount.current -= 1;
      if (pendingRequestCount.current <= 0) {
        pendingRequestCount.current = 0;
        if (wakeTimerRef.current) {
          clearTimeout(wakeTimerRef.current);
          wakeTimerRef.current = null;
        }
        setIsServerWaking(false);
      }
    }
  }

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      setError("");

      try {
        const [releaseData, stepData] = await runWithWakeLoader(() =>
          Promise.all([fetchReleases(), fetchSteps()]),
        );
        setReleases(sortByDueDate(releaseData.releases));
        setSteps(stepData.steps);

        if (releaseData.releases.length > 0) {
          setSelectedId(releaseData.releases[0].id);
        }
      } catch (_error) {
        setError("Could not load releases.");
      } finally {
        setIsLoading(false);
      }
    }

    void load();

    return () => {
      if (wakeTimerRef.current) {
        clearTimeout(wakeTimerRef.current);
      }
    };
  }, []);

  async function handleCreateRelease(payload: {
    name: string;
    dueDate: string;
    additionalInfo: string;
  }) {
    setError("");
    setIsCreating(true);

    try {
      const data = await runWithWakeLoader(() =>
        createRelease({
          ...payload,
          additionalInfo: payload.additionalInfo.trim() || null,
        }),
      );

      setReleases((current) => sortByDueDate([...current, data.release]));
      setSelectedId(data.release.id);
      return true;
    } catch (_error) {
      setError("Could not create release.");
      return false;
    } finally {
      setIsCreating(false);
    }
  }

  async function handleToggleStep(stepIndex: number, checked: boolean) {
    if (!selectedRelease) {
      return;
    }

    setError("");

    const nextCompleted = checked
      ? [...selectedRelease.completedSteps, stepIndex]
      : selectedRelease.completedSteps.filter((index) => index !== stepIndex);

    try {
      const data = await runWithWakeLoader(() =>
        updateReleaseSteps(selectedRelease.id, nextCompleted),
      );
      setReleases((current) =>
        current.map((release) =>
          release.id === selectedRelease.id ? data.release : release,
        ),
      );
    } catch (_error) {
      setError("Could not update steps.");
    }
  }

  async function handleSaveAdditionalInfo(additionalInfo: string) {
    if (!selectedRelease) {
      return false;
    }

    setError("");
    setIsSavingInfo(true);

    try {
      const data = await runWithWakeLoader(() =>
        updateReleaseInfo(selectedRelease.id, additionalInfo),
      );
      setReleases((current) =>
        current.map((release) =>
          release.id === selectedRelease.id ? data.release : release,
        ),
      );
      return true;
    } catch (_error) {
      setError("Could not save additional information.");
      return false;
    } finally {
      setIsSavingInfo(false);
    }
  }

  async function handleDeleteRelease(releaseId: number) {
    setError("");

    try {
      await runWithWakeLoader(() => deleteRelease(releaseId));
      setReleases((current) => {
        const next = current.filter((release) => release.id !== releaseId);
        if (selectedId === releaseId) {
          setSelectedId(next[0]?.id ?? null);
        }
        return next;
      });
    } catch (_error) {
      setError("Could not delete release.");
    }
  }

  return {
    releases,
    steps,
    selectedRelease,
    selectedId,
    isLoading,
    isCreating,
    isSavingInfo,
    isServerWaking,
    error,
    setSelectedId,
    createRelease: handleCreateRelease,
    toggleStep: handleToggleStep,
    saveAdditionalInfo: handleSaveAdditionalInfo,
    deleteRelease: handleDeleteRelease,
  };
}
