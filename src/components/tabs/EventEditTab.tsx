'use client';

import React from 'react';

const EventEditTab: React.FC = () => {
  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center text-gray-500">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-300 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          <p className="text-lg font-medium">イベント編集</p>
          <p className="text-sm mt-1">イベントの詳細編集と関連イベント表示</p>
          <p className="text-xs mt-2 text-gray-400">
            MVP版では未実装
          </p>
        </div>
      </div>
    </div>
  );
};

export default EventEditTab;