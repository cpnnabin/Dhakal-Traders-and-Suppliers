import React from 'react';

/**
 * Reusable text field with consistent styling and a label above the input.
 *
 * Wraps a text input inside a container with a [label], providing
 * a uniform look across login, register, and task forms.
 */
export default function CustomTextField({
  value,
  onChange,
  label,
  hint = '',
  obscureText = false,
  validator,
  icon,
}) {
  const [error, setError] = React.useState(null);

  const handleChange = (e) => {
    const val = e.target.value;
    onChange(val);
    if (validator) {
      setError(validator(val));
    } else {
      setError(null);
    }
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <label
        style={{
          display: 'block',
          fontSize: 14,
          fontWeight: 600,
          color: '#666',
          marginBottom: 8,
        }}
      >
        {label}
      </label>
      <input
        type={obscureText ? 'password' : 'text'}
        value={value}
        onChange={handleChange}
        style={{
          width: '100%',
          padding: '14px 16px',
          fontSize: 16,
          borderRadius: 12,
          border: error ? '1px solid #e53935' : 'none',
          backgroundColor: '#f5f5f5',
          outline: 'none',
          boxSizing: 'border-box',
        }}
        placeholder={hint}
      />
      {error && (
        <span style={{ color: '#e53935', fontSize: 12, marginTop: 4 }}>
          {error}
        </span>
      )}
    </div>
  );
}
