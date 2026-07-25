import { FC } from "react";
import { useAppStore } from "./stores/useAppStore";
import { AppShell } from "./layouts/AppShell";
import { PersonalDashboard } from "./features/dashboard/PersonalDashboard";
import { OrganizationDashboard } from "./features/dashboard/OrganizationDashboard";
import { ProposalList } from "./features/proposals/ProposalList";
import { ProposalCreate } from "./features/proposals/ProposalCreate";
import { ProposalEdit } from "./features/proposals/ProposalEdit";
import { ProposalDetail } from "./features/proposals/ProposalDetail";
import { ProposalReview } from "./features/proposals/ProposalReview";
import { DeliverablesView } from "./features/deliverables/DeliverablesView";
import { PresentationsView } from "./features/presentations/PresentationsView";
import { SchedulePresentation } from "./features/presentations/SchedulePresentation";
import { PresentationDetail } from "./features/presentations/PresentationDetail";
import { QuizTaking } from "./features/assessments/QuizTaking";
import { PeerFeedbackForm } from "./features/assessments/PeerFeedbackForm";
import { KnowledgeLibrary } from "./features/library/KnowledgeLibrary";
import { BookmarksView } from "./features/bookmarks/BookmarksView";
import { PersonalCompetency } from "./features/competency/PersonalCompetency";
import { MyStats } from "./features/stats/MyStats";
import { UserManagement } from "./features/admin/UserManagement";
import { CategoryTaxonomy } from "./features/admin/CategoryTaxonomy";
import { SystemAuditLogs } from "./features/admin/SystemAuditLogs";
import { SettingsView } from "./features/settings/SettingsView";
import { NotFoundView } from "./components/NotFoundView";

import { LoginPage } from "./features/auth/LoginPage";

export default function App() {
  const { activeRoute, activeRole, proposals, presentations, quizzes, isAuthenticated } = useAppStore();

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const renderView = () => {
    // Dashboard Route
    if (activeRoute === "/" || activeRoute === "/dashboard") {
      if (activeRole === "admin") {
        return <OrganizationDashboard />;
      }
      return <PersonalDashboard />;
    }

    // Settings Route
    if (activeRoute === "/settings") return <SettingsView />;

    // Proposals Routes
    if (activeRoute === "/proposals/new") return <ProposalCreate />;
    if (activeRoute.startsWith("/proposals/") && activeRoute.endsWith("/edit")) {
      const id = activeRoute.split("/")[2];
      const proposal = proposals.find((p) => p.id === id);
      if (!proposal) return { isNotFound: true, path: activeRoute };
      return <ProposalEdit proposalId={id} />;
    }
    if (activeRoute.startsWith("/proposals/") && activeRoute.endsWith("/review")) {
      const id = activeRoute.split("/")[2];
      const proposal = proposals.find((p) => p.id === id);
      if (!proposal) return { isNotFound: true, path: activeRoute };
      return <ProposalReview proposalId={id} />;
    }
    if (activeRoute.startsWith("/proposals/")) {
      const id = activeRoute.split("/")[2];
      const proposal = proposals.find((p) => p.id === id);
      if (!proposal) return { isNotFound: true, path: activeRoute };
      return <ProposalDetail proposalId={id} />;
    }
    if (activeRoute === "/proposals") return <ProposalList />;

    // Deliverables Route
    if (activeRoute === "/deliverables") return <DeliverablesView />;

    // Presentations Routes
    if (activeRoute === "/presentations/new") return <SchedulePresentation />;
    if (activeRoute.startsWith("/presentations/")) {
      const id = activeRoute.split("/")[2];
      const presentation = presentations.find((p) => p.id === id);
      if (!presentation) return { isNotFound: true, path: activeRoute };
      return <PresentationDetail presentationId={id} />;
    }
    if (activeRoute === "/presentations") return <PresentationsView />;

    // Assessments / Quizzes Routes
    if (activeRoute.startsWith("/assessments/quizzes/")) {
      const parts = activeRoute.split("/");
      const id = parts[3];
      const quiz = quizzes.find((q) => q.id === id);
      if (!quiz) return { isNotFound: true, path: activeRoute };
      const isResults = activeRoute.endsWith("/results");
      const isTake = activeRoute.endsWith("/take");
      const initialStep = isResults ? "results" : isTake ? "active" : "intro";
      return <QuizTaking quizId={id} initialStep={initialStep} />;
    }
    if (activeRoute.startsWith("/assessments/feedback/")) {
      const id = activeRoute.split("/")[3];
      return <PeerFeedbackForm presentationId={id} />;
    }

    // Knowledge Library Route
    if (activeRoute === "/library") return <KnowledgeLibrary />;

    // Bookmarks Route
    if (activeRoute === "/bookmarks") return <BookmarksView />;

    // Competency Route
    if (activeRoute === "/competency" || activeRoute.startsWith("/competency/")) return <PersonalCompetency />;

    // Stats Route
    if (activeRoute === "/stats" || activeRoute.startsWith("/stats/") || activeRoute.startsWith("/users/")) {
      const id = activeRoute.split("/")[2];
      return <MyStats userId={id} />;
    }

    // Admin Routes
    if (activeRoute === "/admin/users") return <UserManagement />;
    if (activeRoute === "/admin/categories") return <CategoryTaxonomy />;
    if (activeRoute === "/admin/audit") return <SystemAuditLogs />;

    // Fallback 404 Page for any unrecognized route
    return { isNotFound: true, path: activeRoute };
  };

  const view = renderView();

  if ("isNotFound" in view && view.isNotFound) {
    return <NotFoundView path={view.path} />;
  }

  return <AppShell>{view}</AppShell>;
}
