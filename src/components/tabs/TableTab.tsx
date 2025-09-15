'use client';

import React from 'react';

const TableTab: React.FC = () => {
  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center text-gray-500">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-300 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
            </svg>
          </div>
          <p className="text-lg font-medium">テーブル表示</p>
          <p className="text-sm mt-1">年表選択時の状態別表示機能</p>
          <p className="text-xs mt-2 text-gray-400">
            MVP版では未実装
          </p>
        </div>
      </div>
    </div>
  );
};

export default TableTab;