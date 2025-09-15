import React from 'react';
import { useAppContext } from '@/context/AppContext';
import { AppMode } from '@/types/AppTypes';
import TimelineTab from '@/components/tabs/TimelineTab';
import NetworkTab from '@/components/tabs/NetworkTab';
import TableTab from '@/components/tabs/TableTab';
import EventEditTab from '@/components/tabs/EventEditTab';
import RevisionTab from '@/components/tabs/RevisionTab';
import MenuBar from '@/components/menu/MenuBar';

const MainApp: React.FC = () => {
  const { 
    mode, 
    setMode, 
    activeTab, 
    setActiveTab, 
    currentFile,
    isLoggedIn,
    getAvailableTabs 
  } = useAppContext();

  const availableTabs = getAvailableTabs();

  const getModeLabel = (mode: AppMode): string => {
    switch (mode) {
      case 'personal': return '個人ページ';
      case 'wiki': return 'Wiki';
      case 'mypage': return 'マイページ';
      default: return '';
    }
  };

  const getTabLabel = (tabType: string): string => {
    switch (tabType) {
      case 'timeline': return '年表';
      case 'network': return 'ネットワーク';
      case 'table': return 'テーブル';
      case 'event-edit': return 'イベント編集';
      case 'revision': return '更新';
      default: return '';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* メニューバー */}
      <MenuBar />
      
      {/* メインヘッダー */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-full px-4">
          <div className="flex justify-between h-14">
            {/* 左側：タイトルとモード切替 */}
            <div className="flex items-center">
              <h1 className="text-lg font-semibold text-gray-900 mr-6">
                #TL HashtagTimeline
              </h1>
              
              {/* モード切替 */}
              <div className="flex space-x-1 bg-gray-100 rounded-md p-1">
                <button
                  onClick={() => setMode('personal')}
                  className={`px-3 py-1 text-sm font-medium rounded transition-colors ${
                    mode === 'personal'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  個人
                </button>
                {isLoggedIn && (
                  <button
                    onClick={() => setMode('wiki')}
                    className={`px-3 py-1 text-sm font-medium rounded transition-colors ${
                      mode === 'wiki'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Wiki
                  </button>
                )}
                {isLoggedIn && (
                  <button
                    onClick={() => setMode('mypage')}
                    className={`px-3 py-1 text-sm font-medium rounded transition-colors ${
                      mode === 'mypage'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    マイページ
                  </button>
                )}
              </div>
              
              {/* 現在のファイル表示 */}
              {mode === 'personal' && (
                <div className="ml-4 text-sm text-gray-500">
                  {currentFile || '新規ファイル'}
                </div>
              )}
              
              {mode === 'wiki' && (
                <div className="ml-4 text-sm text-gray-500">
                  #TLwiki 公共データ
                </div>
              )}
            </div>

            {/* 右側：タブナビゲーション */}
            <nav className="flex space-x-1">
              {availableTabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                    activeTab === tab
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {getTabLabel(tab)}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* メインコンテンツエリア */}
      <main className="w-full h-[calc(100vh-6rem)] overflow-hidden">
        {activeTab === 'timeline' && <TimelineTab />}
        {activeTab === 'network' && <NetworkTab />}
        {activeTab === 'table' && <TableTab />}
        {activeTab === 'event-edit' && <EventEditTab />}
        {activeTab === 'revision' && <RevisionTab />}
      </main>
    </div>
  );
};

export default MainApp;