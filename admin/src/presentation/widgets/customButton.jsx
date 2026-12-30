import React from 'react';

/**
 * Reusable primary button with an optional loading state.
 *
 * When [isLoading] is true, the button is disabled and shows a circular
 * progress indicator instead of the [text].
 */
export default function CustomButton({ text, onPressed, isLoading = false }) {
  return (
    <button
      className="custom-button"
      style={{
        width: '100%',
        height: 52,
        backgroundColor: isLoading ? '#5c6bc0' : '#3f51b5',
        color: '#fff',
        border: 'none',
        borderRadius: 12,
        cursor: isLoading || !onPressed ? 'not-allowed' : 'pointer',
        fontSize: 16,
        fontWeight: 'bold',
        opacity: isLoading || !onPressed ? 0.6 : 1,
      }}
      disabled={isLoading || !onPressed}
      onClick={onPressed}
    >
      {isLoading ? (
        <svg
          className="spinner"
          width="20"
          height="20"
          viewBox="0 0 50 50"
          style={{ animation: 'spin 1s linear infinite' }}
        >
          <circle
            cx="25"
            cy="25"
            r="20"
            fill="none"
            stroke="#fff"
            strokeWidth="4"
            strokeMiterlimit="10"
            strokeDasharray="100 50"
          />
        </svg>
      ) : (
        text
      )}
    </button>
  );
}
