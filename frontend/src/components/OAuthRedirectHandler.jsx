// @author Nishitha Thatha Anil
import { useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

/**
 * OAuth Redirect Handler
 * Checks if user is returning from OAuth and redirects to saved path
 * Otherwise redirects to dashboard
 */
const OAuthRedirectHandler = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const hasRedirected = useRef(false);

  useEffect(() => {
    // Prevent double-redirect in React Strict Mode
    if (hasRedirected.current) {
      return;
    }

    // Check if we have a saved return path from OAuth flow
    const returnPath = localStorage.getItem('ga_return_path');

    // Check if there's OAuth data in the URL hash
    const hasOAuthHash = location.hash && location.hash.includes('scope=');

    // Mark that we're handling the redirect
    hasRedirected.current = true;

    if (returnPath) {
      // Remove from localStorage AFTER marking we've redirected
      localStorage.removeItem('ga_return_path');

      // Build the destination path
      let destinationPath = returnPath;

      // If returning to analytics page after OAuth, open Google Analytics Style tab
      if (returnPath === '/analytics' && hasOAuthHash) {
        destinationPath = `${returnPath}?tab=analytics${location.hash}`;
      } else if (hasOAuthHash) {
        // For other paths, just preserve OAuth hash
        destinationPath = `${returnPath}${location.hash}`;
      }

      // Small delay to ensure smooth transition
      setTimeout(() => {
        navigate(destinationPath, { replace: true });
      }, 100);
    } else {
      navigate('/dashboard', { replace: true });
    }
  }, [navigate, location]);

  // Show a loading message while redirecting
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
        color: '#666',
        gap: '16px',
      }}
    >
      <div>Completing sign-in...</div>
      <div style={{ fontSize: '14px', color: '#999' }}>Please wait</div>
    </div>
  );
};

export default OAuthRedirectHandler;
