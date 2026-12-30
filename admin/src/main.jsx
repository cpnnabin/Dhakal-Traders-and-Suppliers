import React, { useEffect, useState, useCallback } from 'react';
import { createRoot } from 'react-dom/client';

import ApiClient from './core/network/apiClient.jsx';
import AuthRepositoryImpl from './Data/repositories/authRepositoryImpl.jsx';
import AuthViewModel from './presentation/viewmodels/authViewModel.jsx';
import WebsiteRepositoryImpl from './Data/repositories/websiteRepositoryImpl.jsx';
import WebsiteViewModel from './presentation/viewmodels/websiteViewModel.jsx';
import AdminApp from './app.jsx';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: '#f8fafc', fontFamily: 'system-ui, sans-serif' }}>
          <div style={{ maxWidth: 460, width: '100%', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 28, boxShadow: '0 12px 32px rgba(15,23,42,0.08)' }}>
            <h2 style={{ margin: '0 0 8px', color: '#0f172a', fontSize: 20 }}>Something went wrong</h2>
            <p style={{ margin: '0 0 16px', color: '#64748b', fontSize: 13.5, lineHeight: 1.5 }}>
              {String(this.state.error?.message || this.state.error)}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{ background: '#003371', color: '#fff', border: 0, borderRadius: 999, padding: '10px 20px', fontWeight: 600, cursor: 'pointer' }}
            >
              Reload Admin
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppRoot({ authViewModel, websiteViewModel }) {
  const [route, setRoute] = useState(
    () => window.location.pathname + window.location.search + window.location.hash,
  );

  const navigateTo = useCallback((path) => {
    const dest = String(path || '/');
    if (window.location.pathname + window.location.search + window.location.hash !== dest) {
      window.history.pushState({}, '', dest);
    }
    setRoute(dest);
  }, []);

  useEffect(() => {
    const onPop = () => {
      setRoute(window.location.pathname + window.location.search + window.location.hash);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  return (
    <AdminApp
      authViewModel={authViewModel}
      websiteViewModel={websiteViewModel}
      navigateTo={navigateTo}
      currentRoute={route}
    />
  );
}

function main() {
  const storage = window.localStorage;
  const apiClient = new ApiClient(window.fetch.bind(window), storage);

  const authRepository = new AuthRepositoryImpl(apiClient, storage);
  const websiteRepository = new WebsiteRepositoryImpl(apiClient, storage);

  const authViewModel = new AuthViewModel(authRepository);
  const websiteViewModel = new WebsiteViewModel(websiteRepository);

  createRoot(document.getElementById('app')).render(
    <ErrorBoundary>
      <AppRoot authViewModel={authViewModel} websiteViewModel={websiteViewModel} />
    </ErrorBoundary>,
  );
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', main);
} else {
  main();
}
