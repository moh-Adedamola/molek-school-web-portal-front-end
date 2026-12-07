import { Navigate, useLocation } from 'react-router-dom';
import { useStudentAuth } from '../context/StudentAuthContext';

const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useStudentAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div aria-hidden="true" className="motion-safe:animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
                    <p role="status" className="text-gray-600 text-lg">Loading…</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        // Remember where the student was going, so signing in takes them there (not the default page).
        return <Navigate to="/student/login" replace state={{ from: location.pathname + location.search }} />;
    }

    return children;
};

export default ProtectedRoute;