'use client';

import React from 'react';

const NetworkTab: React.FC = () => {
  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center text-gray-500">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-300 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <p className="text-lg font-medium">ネットワーク表示</p>
          <p className="text-sm mt-1">イベント間の関連性を視覚化します</p>
          <p className="text-xs mt-2 text-gray-400">
            MVP版では未実装 - D3.jsやVis.jsで実装予定
          </p>
        </div>
      </div>
    </div>
  );
};

export default NetworkTab;