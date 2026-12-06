import type { StageStatus } from "../../types";

const statusClass: Record<StageStatus, string> = {
  "Not Started": "badge-neutral",
  "In Progress": "badge-warning",
  "Completed": "badge-success",
  "Failed": "badge-error",
};

export default function StatusBadge({ status }: { status: StageStatus }) {
  return <span className={`status-badge ${statusClass[status]}`}>{status}</span>;
}