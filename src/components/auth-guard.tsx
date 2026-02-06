import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useProfile } from '@/modules/auth/hooks/useAuth';
import { Loader } from 'lucide-react';

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children, requireAuth = true }) => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();

  // Check profile on mount to validate authentication
  const { isLoading: profileLoading, error: profileError } = useProfile();

  // Handle navigation in useEffect to avoid calling during render
  useEffect(() => {
    // If authentication is required but user is not authenticated
    if (requireAuth && (!isLoading && !profileLoading)) {
      // Check if we have a token in localStorage (user might be authenticated)
      const hasToken = !!localStorage.getItem('accessToken');

      if (!isAuthenticated && !hasToken) {
        // No authentication state and no token - redirect to login
        navigate('/login');
        return;
      }

      if (isAuthenticated && profileError) {
        // User is authenticated but profile failed - might be token issue
        console.log('Profile error:', profileError);
        navigate('/login');
        return;
      }
    }

    // If user is authenticated but trying to access auth pages (login, etc.)
    if (!requireAuth && (!isLoading && !profileLoading) && isAuthenticated && !profileError) {
      navigate('/');
      return;
    }
  }, [isAuthenticated, isLoading, profileLoading, profileError, requireAuth, navigate]);

  // Show loading while checking authentication (only for protected routes)
  if (requireAuth && (isLoading || profileLoading)) {
    return (
      <div className="fixed inset-0 bg-white dark:bg-gray-900 flex items-center justify-center z-50">
        <Loader className="animate-spin w-8 h-8 text-blue-600" />
      </div>
    );
  }

  // If authentication is required but user is not authenticated
  if (requireAuth && (!isAuthenticated || profileError)) {
    return null;
  }

  // If user is authenticated but trying to access auth pages (login, etc.)
  if (!requireAuth && isAuthenticated && !profileError) {
    return null;
  }

  return <>{children}</>;
};