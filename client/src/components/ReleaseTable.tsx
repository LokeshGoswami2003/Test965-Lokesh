import type { Release } from "../types/release";
import { formatDate } from "../utils/date";
import { StatusBadge } from "./StatusBadge";

type Props = {
  releases: Release[];
  onSelectRelease: (releaseId: number) => void;
  onDeleteRelease: (releaseId: number) => Promise<void>;
};

export function ReleaseTable({ releases, onSelectRelease, onDeleteRelease }: Props) {
  return (
    <article className="panel">
      <h2>All releases</h2>
      <table>
        <thead>
          <tr>
            <th>Release</th>
            <th>Date</th>
            <th>Status</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {releases.map((release) => (
            <tr key={release.id}>
              <td>
                <button
                  type="button"
                  className="link"
                  onClick={() => onSelectRelease(release.id)}
                >
                  {release.name}
                </button>
              </td>
              <td>{formatDate(release.dueDate)}</td>
              <td>
                <StatusBadge status={release.status} />
              </td>
              <td>
                <button
                  type="button"
                  className="danger"
                  onClick={() => void onDeleteRelease(release.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
