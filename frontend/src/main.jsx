import React, { useState, useEffect, useCallback } from 'react';
import ReactDOM from 'react-dom/client';

import AppRoutes from './presentation/routes/appRoutes.jsx';
import ApiClient from './core/network/apiClient.jsx';
import AuthRepositoryImpl from './Data/repositories/authRepositoryImpl.jsx';
import TaskRepositoryImpl from './Data/repositories/taskRepositoryImpl.jsx';
import WebsiteRepositoryImpl from './Data/repositories/websiteRepositoryImpl.jsx';
import AuthViewModel from './presentation/viewmodels/authViewModel.jsx';
import TaskViewModel from './presentation/viewmodels/taskViewModel.jsx';
import WebsiteViewModel from './presentation/viewmodels/websiteViewModel.jsx';
import TaskManagerApp from './app.jsx';

/**
 * Entry point of the Task Manager React application.
 *
 * Sets up the dependency injection graph and renders the app.
 */
function AppRoot({ authViewModel, taskViewModel, websiteViewModel }) {
  // Default to the splash screen so the app always has a visible entry point.
  const [currentRoute, setCurrentRoute] = useState(
    window.location.pathname || AppRoutes.splash,
  );

  const navigateTo = useCallback((path) => {
    window.history.pushState({}, '', path);
    const [pathname, hash] = String(path).split('#');
    setCurrentRoute(pathname || '/');
    if (hash) {
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentRoute(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  return (
    <TaskManagerApp
      authViewModel={authViewModel}
      taskViewModel={taskViewModel}
      websiteViewModel={websiteViewModel}
      navigateTo={navigateTo}
      currentRoute={currentRoute}
    />
  );
}

function main() {
  const storage = window.localStorage;
  const apiClient = new ApiClient(window.fetch.bind(window), storage);

  const authRepository = new AuthRepositoryImpl(apiClient, storage);
  const taskRepository = new TaskRepositoryImpl(apiClient);
  const websiteRepository = new WebsiteRepositoryImpl(apiClient, storage);

  const authViewModel = new AuthViewModel(authRepository);
  const taskViewModel = new TaskViewModel(taskRepository);
  const websiteViewModel = new WebsiteViewModel(websiteRepository);

  const root = ReactDOM.createRoot(document.getElementById('app'));
  root.render(
    <AppRoot
      authViewModel={authViewModel}
      taskViewModel={taskViewModel}
      websiteViewModel={websiteViewModel}
    />,
  );
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', main);
} else {
  main();
}
