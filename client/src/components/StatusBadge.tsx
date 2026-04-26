import type { ReleaseStatus } from "../types/release";

type Props = {
  status: ReleaseStatus;
};

export function StatusBadge({ status }: Props) {
  return <span className={`status ${status}`}>{status}</span>;
}
