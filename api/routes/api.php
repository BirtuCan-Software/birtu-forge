<?php

use App\Http\Controllers\AuditLogController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CompetencyController;
use App\Http\Controllers\DeliverableController;
use App\Http\Controllers\LibraryController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\PeerFeedbackController;
use App\Http\Controllers\PersonalizationController;
use App\Http\Controllers\PresentationController;
use App\Http\Controllers\ProposalController;
use App\Http\Controllers\ProposalResourceController;
use App\Http\Controllers\QuizController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/
Route::post('/auth/login', [AuthController::class, 'login']);

/*
|--------------------------------------------------------------------------
| Authenticated Sanctum Routes
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    // Auth Profile
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
    Route::post('/auth/change-password', [AuthController::class, 'changePassword']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // User Governance & Account Management
    Route::get('/users', [UserController::class, 'index']);
    Route::middleware('admin')->group(function () {
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{id}', [UserController::class, 'update']);
        Route::delete('/users/{id}', [UserController::class, 'destroy']);
    });

    // Proposals CRUD & Lifecycle Actions
    Route::get('/proposals', [ProposalController::class, 'index']);
    Route::post('/proposals', [ProposalController::class, 'store']);
    Route::get('/proposals/{id}', [ProposalController::class, 'show']);
    Route::put('/proposals/{id}', [ProposalController::class, 'update']);
    Route::post('/proposals/{id}/submit', [ProposalController::class, 'submit']);
    Route::post('/proposals/{id}/review', [ProposalController::class, 'review'])->middleware('admin');
    Route::post('/proposals/{id}/start-research', [ProposalController::class, 'startResearch']);
    Route::post('/proposals/{id}/request-extension', [ProposalController::class, 'requestExtension']);
    Route::post('/proposals/{id}/admin-reset-extension', [ProposalController::class, 'adminResetExtension'])->middleware('admin');
    Route::post('/proposals/{id}/request-deletion', [ProposalController::class, 'requestDeletion']);
    Route::post('/proposals/{id}/approve-deletion', [ProposalController::class, 'approveDeletion'])->middleware('admin');
    Route::post('/proposals/{id}/reject-deletion', [ProposalController::class, 'rejectDeletion'])->middleware('admin');

    // Deliverables & Artifact Versioning
    Route::get('/deliverables', [DeliverableController::class, 'index']);
    Route::post('/proposals/{proposalId}/deliverables', [DeliverableController::class, 'store']);
    Route::put('/proposals/{proposalId}/deliverables/{deliverableId}', [DeliverableController::class, 'update']);
    Route::delete('/proposals/{proposalId}/deliverables/{deliverableId}', [DeliverableController::class, 'destroy']);
    Route::post('/deliverables/{deliverableId}/artifacts', [DeliverableController::class, 'submitArtifact']);

    // Proposal External References & Resources
    Route::post('/proposals/{proposalId}/resources', [ProposalResourceController::class, 'store']);
    Route::put('/proposals/{proposalId}/resources/{resourceId}', [ProposalResourceController::class, 'update']);
    Route::delete('/proposals/{proposalId}/resources/{resourceId}', [ProposalResourceController::class, 'destroy']);

    // Presentations Showcase
    Route::get('/presentations', [PresentationController::class, 'index']);
    Route::post('/presentations', [PresentationController::class, 'store']);
    Route::get('/presentations/{id}', [PresentationController::class, 'show']);
    Route::put('/presentations/{id}/agenda', [PresentationController::class, 'updateAgenda']);
    Route::post('/presentations/{id}/live', [PresentationController::class, 'setLive']);
    Route::post('/presentations/{id}/end', [PresentationController::class, 'endPresentation']);

    // Technical Verification Quizzes
    Route::get('/quizzes', [QuizController::class, 'index']);
    Route::post('/quizzes', [QuizController::class, 'store']);
    Route::get('/quizzes/{id}', [QuizController::class, 'show']);
    Route::put('/quizzes/{id}', [QuizController::class, 'update']);
    Route::post('/quizzes/{id}/publish', [QuizController::class, 'publish']);
    Route::delete('/quizzes/{id}', [QuizController::class, 'destroy']);
    Route::post('/quizzes/{id}/submit', [QuizController::class, 'submit']);

    // Peer Feedback
    Route::get('/peer-feedbacks', [PeerFeedbackController::class, 'index']);
    Route::post('/peer-feedbacks', [PeerFeedbackController::class, 'store']);
    Route::put('/peer-feedbacks/{id}', [PeerFeedbackController::class, 'update']);
    Route::delete('/peer-feedbacks/{id}', [PeerFeedbackController::class, 'destroy']);

    // 16-Domain Competency Matrix & Taxonomy
    Route::get('/competency/me', [CompetencyController::class, 'getPersonalCompetency']);
    Route::get('/competency/users/{userId}', [CompetencyController::class, 'getPersonalCompetency']);
    Route::get('/competency/org-metrics', [CompetencyController::class, 'getOrgMetrics'])->middleware('admin');
    Route::get('/competency/taxonomy', [CompetencyController::class, 'getCategoryTaxonomy']);

    // Knowledge Library & Global Search
    Route::get('/library', [LibraryController::class, 'index']);
    Route::get('/search', [SearchController::class, 'globalSearch']);

    // Audit Logs
    Route::get('/audit-logs', [AuditLogController::class, 'index'])->middleware('admin');

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markRead']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead']);
    Route::delete('/notifications/{id}', [NotificationController::class, 'destroy']);
    Route::delete('/notifications', [NotificationController::class, 'destroyAll']);

    // Personalization Settings
    Route::get('/personalization', [PersonalizationController::class, 'show']);
    Route::put('/personalization', [PersonalizationController::class, 'update']);
});
