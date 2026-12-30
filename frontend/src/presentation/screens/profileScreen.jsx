import React, { useState, useEffect } from 'react';
import { useViewModel } from '../viewmodels/baseViewModel.jsx';
import CustomButton from '../widgets/customButton.jsx';
import CustomTextField from '../widgets/customTextField.jsx';

/**
 * Profile screen displaying the authenticated user's account details.
 *
 * Responsibilities:
 * - Shows the current user's name, email, and ID.
 * - Allows the user to update their name and/or email.
 * - Provides a logout button that clears the session.
 * - Observes [AuthViewModel] for loading and error states.
 */
export default function ProfileScreen({ authViewModel, navigateTo }) {
  const avm = useViewModel(authViewModel);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const user = avm.user;
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [avm.user]);

  const handleSaveProfile = async () => {
    const success = await avm.updateProfile({
      name: name.trim() || undefined,
      email: email.trim() || undefined,
    });
    if (success) {
      setIsEditing(false);
      alert('Profile updated successfully');
    }
  };

  const handleLogout = async () => {
    await avm.logout();
    navigateTo('/login');
  };

  const user = avm.user;

  if (avm.isLoading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          padding: 40,
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            border: '3px solid #e0e0e0',
            borderTopColor: '#3f51b5',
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

  if (avm.error) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <p style={{ color: '#c62828', marginBottom: 12 }}>{avm.error}</p>
        <CustomButton
          text="Retry"
          onPressed={() => avm.refreshProfile()}
        />
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <p>No user profile available</p>
      </div>
    );
  }

  return (
    <div style={{ padding: 24, maxWidth: 500, margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
        }}
      >
        <h2 style={{ fontSize: 20, fontWeight: 'bold', margin: 0 }}>
          Profile
        </h2>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            style={{
              background: 'none',
              border: 'none',
              color: '#3f51b5',
              cursor: 'pointer',
              fontSize: 18,
            }}
          >
            ✏️
          </button>
        )}
      </div>

      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div
          style={{
            width: 80,
            height: 80,
            backgroundColor: '#3f51b5',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            fontSize: 36,
            color: '#fff',
          }}
        >
          👤
        </div>
        <h2 style={{ fontSize: 26, fontWeight: 'bold', margin: 0 }}>
          {user.name}
        </h2>
        <p style={{ color: '#666', marginTop: 8 }}>{user.email}</p>
      </div>

      <div
        style={{
          backgroundColor: '#fff',
          padding: 16,
          borderRadius: 8,
          border: '1px solid #e0e0e0',
          marginBottom: 32,
        }}
      >
        <h3 style={{ marginTop: 0, fontSize: 16, fontWeight: 'bold' }}>
          Account Details
        </h3>
        <div style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', gap: 16, marginBottom: 10 }}>
            <span style={{ width: 80, color: '#666', fontSize: 14 }}>
              User ID
            </span>
            <span style={{ fontSize: 14 }}>{user.id}</span>
          </div>
          <div style={{ display: 'flex', gap: 16, marginBottom: 10 }}>
            <span style={{ width: 80, color: '#666', fontSize: 14 }}>
              Name
            </span>
            <span style={{ fontSize: 14 }}>{user.name}</span>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <span style={{ width: 80, color: '#666', fontSize: 14 }}>
              Email
            </span>
            <span style={{ fontSize: 14 }}>{user.email}</span>
          </div>
        </div>
      </div>

      {isEditing && (
        <>
          <div
            style={{
              backgroundColor: '#fff',
              padding: 16,
              borderRadius: 8,
              border: '1px solid #e0e0e0',
              marginBottom: 24,
            }}
          >
            <h3 style={{ marginTop: 0, fontSize: 16, fontWeight: 'bold' }}>
              Edit Profile
            </h3>
            <CustomTextField
              value={name}
              onChange={setName}
              label="Full Name"
              hint="John Doe"
            />
            <CustomTextField
              value={email}
              onChange={setEmail}
              label="Email"
              hint="you@example.com"
            />
            <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
              <CustomButton
                text="Save"
                isLoading={avm.isLoading}
                onPressed={handleSaveProfile}
              />
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  backgroundColor: 'transparent',
                  color: '#666',
                  border: '1px solid #e0e0e0',
                  borderRadius: 8,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </>
      )}

      <CustomButton
        text="Logout"
        onPressed={handleLogout}
      />
    </div>
  );
}

