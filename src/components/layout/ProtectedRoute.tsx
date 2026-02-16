import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

function LoadingSpinner() {
    return (
        <div className="min-h-screen w-full flex items-center justify-center">
            <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
    );
}

/**
 * Route guard that requires authentication only.
 * Use for routes like /onboarding where the user is logged in but hasn't
 * completed onboarding yet.
 */
export function AuthenticatedRoute() {
    const { user, loading } = useAuth();

    if (loading) return <LoadingSpinner />;
    if (!user) return <Navigate to="/auth" replace />;

    return <Outlet />;
}

/**
 * Route guard that requires authentication AND completed onboarding.
 * Redirects to /auth if not logged in, or /onboarding if not onboarded.
 * Used as a layout route — all child <Route>s inherit the protection.
 */
export function ProtectedRoute() {
    const { user, loading, isOnboarded } = useAuth();

    if (loading) return <LoadingSpinner />;
    if (!user) return <Navigate to="/landing" replace />;
    if (!isOnboarded) return <Navigate to="/onboarding" replace />;

    return <Outlet />;
}
