'use client';

import React from 'react';

interface AddEventFABProps {
  onClick: () => void;
}

const AddEventFAB: React.FC<AddEventFABProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="no-pan text-white font-medium transition-all duration-200 hover:opacity-90 hover:scale-105"
      style={{
        backgroundColor: '#e29548ff',
        padding: '8px 16px',
        borderRadius: '6px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis'
      }}
      title="新しいイベントを追加"
    >
      ✨ イベント追加
    </button>
  );
};

export default AddEventFAB;