import React, { FC } from "react";
import { Edit3 } from "lucide-react";
import { formatDateTime } from "../../../utils/format";

interface EditedBadgeProps {
  updatedAt?: string;
}

export const EditedBadge: FC<EditedBadgeProps> = ({ updatedAt }) => {
  if (!updatedAt) return null;
  return (
    <span
      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--tangelo-500)]/10 text-[var(--tangelo-500)] text-[10px] font-mono-data border border-[var(--tangelo-500)]/20"
      title={`Updated at ${formatDateTime(updatedAt)}`}
    >
      <Edit3 className="h-2.5 w-2.5" />
      <span>Edited</span>
      <span className="text-[9px] opacity-80">({formatDateTime(updatedAt)})</span>
    </span>
  );
};

