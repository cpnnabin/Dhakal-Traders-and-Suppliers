import React, { useState } from 'react';
import { useViewModel } from '../viewmodels/baseViewModel.jsx';
import CustomButton from '../widgets/customButton.jsx';
import CustomTextField from '../widgets/customTextField.jsx';

/**
 * Registration screen where new users create an account.
 *
 * On successful registration the user is redirected to the home screen. On
 * failure the error message exposed by [AuthViewModel] is displayed below the
 * button.
 */
export default function RegisterScreen({ authViewModel, navigateTo }) {
  const vm = useViewModel(authViewModel);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    const success = await vm.register({ name, email, password });
    if (success) {
      navigateTo('/home');
    }
  };

  return (
    <div style={{ padding: 24, maxWidth: 400, margin: '0 auto' }}>
      <h2 style={{ fontSize: 26, fontWeight: 'bold', marginBottom: 8 }}>
        Create account
      </h2>
      <p style={{ color: '#666', marginBottom: 32 }}>Join us today</p>

      <form onSubmit={handleRegister}>
        <CustomTextField
          value={name}
          onChange={setName}
          label="Full Name"
          hint="John Doe"
          validator={(val) => {
            if (!val) return 'Name is required';
            return null;
          }}
        />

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
            if (val.length < 6) return 'Minimum 6 characters';
            return null;
          }}
        />

        <CustomButton
          text="Register"
          isLoading={vm.isLoading}
          onPressed={handleRegister}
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
          onClick={() => navigateTo('/login')}
        >
          Already have an account? Login
        </p>
      </form>
    </div>
  );
}

