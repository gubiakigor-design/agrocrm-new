import React from 'react';

// Small reusable search input used at the top of every tab table.
export default function SearchBar({ value, onChange, placeholder, filters }) {
  return (
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || 'Пошук...'}
        style={{
          flex: '1 1 220px',
          padding: '9px 12px',
          border: '1px solid var(--line)',
          borderRadius: 8,
          fontSize: 13.5,
          background: '#FCFBF8'
        }}
      />
      {filters}
    </div>
  );
}
