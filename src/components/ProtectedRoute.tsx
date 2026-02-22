import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
    requiredAdmin?: boolean;
}

export function ProtectedRoute({ requiredAdmin = false }: ProtectedRouteProps) {
    const { user, profile, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-secondary">
                <div className="flex flex-col items-center">
                    <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
                    <p className="text-text-muted">Autenticando...</p>
                </div>
            </div>
        );
    }

    if (!user || !profile) {
        return <Navigate to="/login" replace />;
    }

    if (profile.status === 'pendente') {
        return <Navigate to="/pendente" replace />;
    }

    if (profile.status === 'recusado') {
        return <Navigate to="/login" replace />;
    }

    if (requiredAdmin && !profile.is_admin) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}
