import { FC } from "react";
import { ProposalStatus, DeliverableStatus } from "../../types";
import { getProposalStatusColor, getProposalStatusLabel, getDeliverableStatusLabel } from "../../utils/format";

interface StatusBadgeProps {
  status: ProposalStatus | DeliverableStatus | "scheduled" | "live" | "completed" | "cancelled" | "published" | "draft" | "open" | "closed";
  type?: "proposal" | "deliverable" | "presentation" | "quiz";
  size?: "sm" | "md";
  className?: string;
}

export const StatusBadge: FC<StatusBadgeProps> = ({ status, type = "proposal", size = "md", className = "" }) => {
  let label = status as string;
  let dotColor = "bg-[#8B93A1]";
  let textColor = "text-[#8B93A1]";
  let isPulse = false;

  if (type === "proposal") {
    const info = getProposalStatusColor(status as ProposalStatus);
    label = getProposalStatusLabel(status as ProposalStatus);
    dotColor = info.dot;
    textColor = info.text;
  } else if (type === "deliverable") {
    label = getDeliverableStatusLabel(status as DeliverableStatus);
    if (status === "accepted") {
      dotColor = "bg-[#3DD68C]";
      textColor = "text-[#3DD68C]";
    } else if (status === "submitted" || status === "in_progress") {
      dotColor = "bg-[#4C9EFF]";
      textColor = "text-[#4C9EFF]";
    } else if (status === "changes_requested") {
      dotColor = "bg-[#FFC24C]";
      textColor = "text-[#FFC24C]";
    } else if (status === "overdue") {
      dotColor = "bg-[#FF4D4F]";
      textColor = "text-[#FF4D4F]";
    }
  } else if (type === "presentation") {
    if (status === "live") {
      label = "LIVE NOW";
      dotColor = "bg-[#FF6B1A]";
      textColor = "text-[#FF6B1A]";
      isPulse = true;
    } else if (status === "scheduled") {
      label = "Scheduled";
      dotColor = "bg-[#FF6B1A]";
      textColor = "text-[#FF6B1A]";
    } else if (status === "completed") {
      label = "Completed";
      dotColor = "bg-[#3DD68C]";
      textColor = "text-[#3DD68C]";
    } else if (status === "cancelled") {
      label = "Cancelled";
      dotColor = "bg-[#FF4D4F]";
      textColor = "text-[#FF4D4F]";
    }
  } else if (type === "quiz") {
    if (status === "published" || status === "open") {
      label = "Published";
      dotColor = "bg-[#3DD68C]";
      textColor = "text-[#3DD68C]";
    } else if (status === "draft") {
      label = "Draft";
      dotColor = "bg-[#8B93A1]";
      textColor = "text-[#8B93A1]";
    } else if (status === "closed") {
      label = "Closed";
      dotColor = "bg-[#6E7681]";
      textColor = "text-[#6E7681]";
    }
  }

  const px = size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded bg-[var(--surface-2)] font-mono-data uppercase tracking-wider font-medium border border-[var(--border-subtle)] ${px} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor} ${isPulse ? "animate-pulse-live" : ""}`} />
      <span className={textColor}>{label}</span>
    </span>
  );
};
