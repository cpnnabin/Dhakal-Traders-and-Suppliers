import React, { useState } from 'react';
import dhakalLogo from '../../assets/dhakal-logo.png';
import { useViewModel } from '../viewmodels/baseViewModel.jsx';
import CustomButton from '../widgets/customButton.jsx';
import CustomTextField from '../widgets/customTextField.jsx';
import { PUBLIC_SITE_URL } from '../routes/appRoutes.jsx';
import '../../styles/app.css';

/**
 * Direct centered Email & Password login screen for Dhakal Traders Admin.
 * Login-only (no public registration).
 */
export default function LoginScreen({ authViewModel, navigateTo }) {
  const vm = useViewModel(authViewModel);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    const success = await vm.login({ email, password });
    if (success) {
      const next = window.sessionStorage.getItem('post_login_route');
      if (next) {
        window.sessionStorage.removeItem('post_login_route');
        navigateTo(next);
      } else {
        navigateTo('/');
      }
    }
  };

  return (
    <div
      className="dt-app gss-cpanel-gate"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        background: 'linear-gradient(155deg, #f1f5f9 0%, #e0f2fe 100%)',
      }}
    >
      <div
        className="gss-cpanel-gate-card"
        style={{ width: '100%', maxWidth: 420, textAlign: 'left', padding: '34px 30px' }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <img
            src={dhakalLogo}
            alt="Dhakal Traders"
            style={{
              width: 64,
              height: 64,
              margin: '0 auto 12px',
              display: 'block',
              borderRadius: 14,
              objectFit: 'contain',
              padding: 5,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
            }}
          />
          <span className="gss-eyebrow" style={{ display: 'block', marginBottom: 6 }}>
            Admin Portal
          </span>
          <h1 className="gss-h2" style={{ fontSize: 24, margin: '0 0 6px' }}>
            Dhakal Traders Admin
          </h1>
          <p className="gss-sub" style={{ fontSize: 13.5, margin: 0 }}>
            Sign in with your authorized email and password.
          </p>
        </div>

        <form onSubmit={handleLogin}>
          <CustomTextField
            value={email}
            onChange={setEmail}
            label="Email"
            hint="you@example.com"
            validator={(val) => {
              if (!val) return 'Email is required';
              if (!val.includes('@')) return 'Enter a valid email';
              return null;
            }}
          />

          <CustomTextField
            value={password}
            onChange={setPassword}
            label="Password"
            hint="••••••••"
            obscureText
            validator={(val) => {
              if (!val) return 'Password is required';
              return null;
            }}
          />

          <CustomButton
            text="Sign In"
            isLoading={vm.isLoading}
            onPressed={handleLogin}
          />

          {vm.error && (
            <div
              style={{
                marginTop: 14,
                padding: '10px 12px',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: 10,
                color: '#b91c1c',
                fontSize: 13.5,
              }}
            >
              {vm.error}
            </div>
          )}

          <div style={{ marginTop: 16, textAlign: 'center' }}>
            <a
              href={PUBLIC_SITE_URL}
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: '#003371',
                textDecoration: 'none',
              }}
            >
              ← Visit Dhakal Traders Website
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
