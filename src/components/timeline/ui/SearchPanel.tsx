'use client';

import React, { useState } from 'react';

interface SearchPanelProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onCreateTimeline: () => void;
  relatedTags: string[];
  onTagClick: (tag: string) => void;
}

const SearchPanel: React.FC<SearchPanelProps> = ({
  searchQuery,
  onSearchChange,
  onCreateTimeline,
  relatedTags,
  onTagClick
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div
      className="no-pan w-48 bg-white border border-gray-200 rounded-lg shadow-md"
      style={{
        backgroundColor: '#f5f5f3',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
      }}
    >
      <div className="p-4">
        {/* 検索入力フィールド */}
        <div className="relative mb-3">
          <div className="flex items-center">
            <span className="absolute left-3 text-gray-400">🔍</span>
            <input
              type="search"
              placeholder="タグやキーワードで検索"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              style={{
                borderColor: 'var(--gray-300)',
                borderRadius: '6px'
              }}
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-3 text-gray-400 hover:text-gray-600 text-sm"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* タグ表示エリア */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-700">関連タグ</span>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              {isExpanded ? '▲' : '▼'}
            </button>
          </div>

          {(isExpanded || relatedTags.length <= 3) && (
            <div className="flex flex-wrap gap-1">
              {relatedTags.slice(0, isExpanded ? relatedTags.length : 3).map((tag, index) => (
                <button
                  key={index}
                  onClick={() => onTagClick(tag)}
                  className="px-2 py-1 text-xs rounded transition-colors hover:opacity-80"
                  style={{
                    backgroundColor: '#c8eaeeff',
                    color: '#1b5f65ff'
                  }}
                >
                  {tag}
                </button>
              ))}
              {!isExpanded && relatedTags.length > 3 && (
                <span className="text-xs text-gray-400">
                  +{relatedTags.length - 3}
                </span>
              )}
            </div>
          )}
        </div>

        {/* 年表作成ボタン */}
        <button
          onClick={onCreateTimeline}
          className="w-full py-2 text-sm font-medium text-white rounded transition-colors hover:opacity-90"
          style={{
            backgroundColor: '#319ca5ff'
          }}
        >
          年表を作成
        </button>
      </div>
    </div>
  );
};

export default SearchPanel;