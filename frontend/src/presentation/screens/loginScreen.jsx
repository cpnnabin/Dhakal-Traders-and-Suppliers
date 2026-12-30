import React, { useState } from 'react';
import { useViewModel } from '../viewmodels/baseViewModel.jsx';
import CustomButton from '../widgets/customButton.jsx';
import CustomTextField from '../widgets/customTextField.jsx';

/**
 * Login screen where existing users authenticate with email and password.
 *
 * On successful login the user is redirected to the home screen. On failure
 * the error message exposed by [AuthViewModel] is displayed below the button.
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
        navigateTo('/home');
      }
    }
  };

  return (
    <div style={{ padding: 24, maxWidth: 400, margin: '0 auto' }}>
      <h2 style={{ fontSize: 26, fontWeight: 'bold', marginBottom: 8 }}>
        Welcome back
      </h2>
      <p style={{ color: '#666', marginBottom: 32 }}>
        Sign in to your account
      </p>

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
          text="Login"
          isLoading={vm.isLoading}
          onPressed={handleLogin}
        />

        {vm.error && (
          <div
            style={{
              marginTop: 16,
              padding: 12,
              backgroundColor: '#ffebee',
              border: '1px solid #ef9a9a',
              borderRadius: 8,
              color: '#c62828',
            }}
          >
            {vm.error}
          </div>
        )}

        <p
          style={{
            marginTop: 16,
            textAlign: 'center',
            fontSize: 14,
            color: '#3f51b5',
            cursor: 'pointer',
          }}
          onClick={() => navigateTo('/register')}
        >
          Don't have an account? Register
        </p>

        <div style={{ marginTop: 20, textAlign: 'center' }}>
          <button
            type="button"
            onClick={() => navigateTo('/')}
            style={{
              width: '100%',
              padding: '12px 16px',
              backgroundColor: '#003087',
              color: '#fff',
              border: 'none',
              borderRadius: 12,
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            🌿 Visit Dhakal Traders Website
          </button>
        </div>
      </form>
    </div>
  );
}

