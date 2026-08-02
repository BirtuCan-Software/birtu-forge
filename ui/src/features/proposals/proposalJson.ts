import { Proposal } from "../../types";

export function proposalToJson(proposal: Proposal): string {
  return JSON.stringify(
    {
      title: proposal.title,
      category: proposal.category,
      difficulty: proposal.difficulty,
      tags: proposal.tags,
      problemStatement: proposal.problemStatement,
      expectedOutcomes: proposal.expectedOutcomes,
      scope: proposal.scope,
      outOfScope: proposal.outOfScope || "",
      timeEstimate: proposal.timeEstimate,
      targetCompletionDate: proposal.targetCompletionDate,
      presentationDurationMinutes: proposal.presentationDurationMinutes,
      reviewerId: proposal.reviewer?.id,
      resources: proposal.resources.map(({ title, url, type, notes }) => ({ title, url, type, notes })),
      deliverables: proposal.deliverables.map(({ title, type, requirement, description, dueDate, status }) => ({
        title,
        type,
        requirement,
        description,
        dueDate,
        status,
      })),
    },
    null,
    2
  );
}
