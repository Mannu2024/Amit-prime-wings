import { useEffect, useState } from 'react';
import { AdminPortal } from './components/AdminPortal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicWebsite } from './components/PublicWebsite';

function isAdminHash(): boolean {
  const normalized = window.location.hash.toLowerCase();
  return normalized === '#admin' || normalized === '#/admin';
}

export default function App() {
  const [view, setView] = useState<'public' | 'admin'>(() =>
    isAdminHash() ? 'admin' : 'public'
  );

  useEffect(() => {
    const handleHashChange = () => {
      setView(isAdminHash() ? 'admin' : 'public');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const openAdminPortal = () => {
    window.location.hash = '#admin';
    setView('admin');
    window.scrollTo({ top: 0 });
  };

  const backToWebsite = () => {
    window.location.hash = '#/';
    setView('public');
    window.scrollTo({ top: 0 });
  };

  return (
    <ErrorBoundary>
      {view === 'admin' ? (
        <AdminPortal onBackToWebsite={backToWebsite} />
      ) : (
        <PublicWebsite onOpenAdminPortal={openAdminPortal} />
      )}
    </ErrorBoundary>
  );
}
