import { useEffect, useState } from "react";
import type { Release } from "../types/release";
import { formatDate, formatTime } from "../utils/date";
import { StatusBadge } from "./StatusBadge";

type Props = {
  release: Release | null;
  steps: string[];
  isSavingInfo: boolean;
  onToggleStep: (stepIndex: number, checked: boolean) => Promise<void>;
  onSaveAdditionalInfo: (additionalInfo: string) => Promise<boolean>;
};

export function ReleaseDetails({
  release,
  steps,
  isSavingInfo,
  onToggleStep,
  onSaveAdditionalInfo,
}: Props) {
  const [infoDraft, setInfoDraft] = useState("");

  useEffect(() => {
    setInfoDraft(release?.additionalInfo ?? "");
  }, [release]);

  if (!release) {
    return (
      <article className="panel">
        <p>Select a release to manage its checklist.</p>
      </article>
    );
  }

  return (
    <article className="panel">
      <h2>{release.name}</h2>
      <p className="subtitle">
        Due: {formatDate(release.dueDate)} at {formatTime(release.dueDate)}
      </p>
      <StatusBadge status={release.status} />

      <div className="steps">
        {steps.map((step, index) => (
          <label key={step} className="step">
            <input
              type="checkbox"
              checked={release.completedSteps.includes(index)}
              onChange={(event) => void onToggleStep(index, event.target.checked)}
            />
            <span>{step}</span>
          </label>
        ))}
      </div>

      <label className="info-label" htmlFor="additionalInfo">
        Additional notes / risks
      </label>
      <textarea
        id="additionalInfo"
        rows={6}
        value={infoDraft}
        onChange={(event) => setInfoDraft(event.target.value)}
      />
      <button
        type="button"
        onClick={() => void onSaveAdditionalInfo(infoDraft)}
        disabled={isSavingInfo}
      >
        {isSavingInfo ? "Saving..." : "Save"}
      </button>
    </article>
  );
}
