import React, { useEffect } from 'react';

/**
 * Splash screen shown while the app performs its initial session check.
 *
 * After a short delay the app navigates to the login screen. The
 * [HomeScreen] performs the final auth guard, so this screen always defers
 * to login and lets HomeScreen redirect to home if a valid session already
 * exists.
 */
export default function SplashScreen({ navigateTo }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      navigateTo('/login');
    }, 2000);
    return () => clearTimeout(timer);
  }, [navigateTo]);

  return (
    <div
      style={{
        backgroundColor: '#3f51b5',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          fontSize: 80,
          marginBottom: 24,
        }}
      >
        📋
      </div>
      <h1
        style={{
          fontSize: 28,
          fontWeight: 'bold',
          margin: 0,
        }}
      >
        Task Manager
      </h1>
      <p
        style={{
          color: 'rgba(255,255,255,0.7)',
          fontSize: 14,
          marginTop: 8,
        }}
      >
        Node.js Express + React MVVM
      </p>
      <div
        style={{
          marginTop: 40,
          width: 32,
          height: 32,
          border: '3px solid rgba(255,255,255,0.3)',
          borderTopColor: '#fff',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }}
      />
      <style>
        {`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
}
