import { lazy, Suspense } from "react";
import { useAppStore } from "./stores/useAppStore";
import { AppShell } from "./layouts/AppShell";
import { Loader2 } from "lucide-react";

const PersonalDashboard = lazy(() => import("./features/dashboard/PersonalDashboard").then((m) => ({ default: m.PersonalDashboard })));
const OrganizationDashboard = lazy(() => import("./features/dashboard/OrganizationDashboard").then((m) => ({ default: m.OrganizationDashboard })));
const ProposalList = lazy(() => import("./features/proposals/ProposalList").then((m) => ({ default: m.ProposalList })));
const ProposalCreate = lazy(() => import("./features/proposals/ProposalCreate").then((m) => ({ default: m.ProposalCreate })));
const ProposalEdit = lazy(() => import("./features/proposals/ProposalEdit").then((m) => ({ default: m.ProposalEdit })));
const ProposalDetail = lazy(() => import("./features/proposals/ProposalDetail").then((m) => ({ default: m.ProposalDetail })));
const ProposalReview = lazy(() => import("./features/proposals/ProposalReview").then((m) => ({ default: m.ProposalReview })));
const DeliverablesView = lazy(() => import("./features/deliverables/DeliverablesView").then((m) => ({ default: m.DeliverablesView })));
const PresentationsView = lazy(() => import("./features/presentations/PresentationsView").then((m) => ({ default: m.PresentationsView })));
const SchedulePresentation = lazy(() => import("./features/presentations/SchedulePresentation").then((m) => ({ default: m.SchedulePresentation })));
const PresentationDetail = lazy(() => import("./features/presentations/PresentationDetail").then((m) => ({ default: m.PresentationDetail })));
const QuizTaking = lazy(() => import("./features/assessments/QuizTaking").then((m) => ({ default: m.QuizTaking })));
const PeerFeedbackForm = lazy(() => import("./features/assessments/PeerFeedbackForm").then((m) => ({ default: m.PeerFeedbackForm })));
const KnowledgeLibrary = lazy(() => import("./features/library/KnowledgeLibrary").then((m) => ({ default: m.KnowledgeLibrary })));
const BookmarksView = lazy(() => import("./features/bookmarks/BookmarksView").then((m) => ({ default: m.BookmarksView })));
const PersonalCompetency = lazy(() => import("./features/competency/PersonalCompetency").then((m) => ({ default: m.PersonalCompetency })));
const MyStats = lazy(() => import("./features/stats/MyStats").then((m) => ({ default: m.MyStats })));
const UserManagement = lazy(() => import("./features/admin/UserManagement").then((m) => ({ default: m.UserManagement })));
const CategoryTaxonomy = lazy(() => import("./features/admin/CategoryTaxonomy").then((m) => ({ default: m.CategoryTaxonomy })));
const SystemAuditLogs = lazy(() => import("./features/admin/SystemAuditLogs").then((m) => ({ default: m.SystemAuditLogs })));
const SettingsView = lazy(() => import("./features/settings/SettingsView").then((m) => ({ default: m.SettingsView })));
const NotFoundView = lazy(() => import("./components/NotFoundView").then((m) => ({ default: m.NotFoundView })));
const LoginPage = lazy(() => import("./features/auth/LoginPage").then((m) => ({ default: m.LoginPage })));

const PageLoader = () => (
  <div className="min-h-[50vh] w-full flex items-center justify-center">
    <Loader2 className="h-7 w-7 text-[var(--tangelo-500)] animate-spin" aria-label="Loading page" />
  </div>
);

export default function App() {
  const { activeRoute, activeRole, isAuthenticated, isAuthLoading } = useAppStore();

  if (isAuthLoading) {
    return (
      <div className="min-h-screen w-full bg-[#0B0D10] flex flex-col items-center justify-center gap-3 text-white">
        <Loader2 className="h-8 w-8 text-[#FF6B1A] animate-spin" />
        <span className="text-xs font-mono-data tracking-wider uppercase opacity-70">Opening your workspace...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Suspense fallback={<PageLoader />}><LoginPage /></Suspense>;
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
      return <ProposalEdit proposalId={id} />;
    }
    if (activeRoute.startsWith("/proposals/") && activeRoute.endsWith("/review")) {
      if (activeRole !== "admin") return <NotFoundView path={activeRoute} />;
      const id = activeRoute.split("/")[2];
      return <ProposalReview proposalId={id} />;
    }
    if (activeRoute.startsWith("/proposals/")) {
      const id = activeRoute.split("/")[2];
      return <ProposalDetail proposalId={id} />;
    }
    if (activeRoute === "/proposals") return <ProposalList />;

    // Deliverables Route
    if (activeRoute === "/deliverables") return <DeliverablesView />;

    // Presentations Routes
    if (activeRoute === "/presentations/new") return <SchedulePresentation />;
    if (activeRoute.startsWith("/presentations/")) {
      const id = activeRoute.split("/")[2];
      return <PresentationDetail presentationId={id} />;
    }
    if (activeRoute === "/presentations") return <PresentationsView />;

    // Assessments / Quizzes Routes
    if (activeRoute.startsWith("/assessments/quizzes/")) {
      const parts = activeRoute.split("/");
      const id = parts[3];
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
    if (activeRoute.startsWith("/admin/") && activeRole !== "admin") {
      return <NotFoundView path={activeRoute} />;
    }
    if (activeRoute === "/admin/users") return <UserManagement />;
    if (activeRoute === "/admin/categories") return <CategoryTaxonomy />;
    if (activeRoute === "/admin/audit") return <SystemAuditLogs />;

    // Fallback 404 Page for any unrecognized route
    return <NotFoundView path={activeRoute} />;
  };

  const view = renderView();

  return <AppShell><Suspense fallback={<PageLoader />}>{view}</Suspense></AppShell>;
}
