import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { MenuItem } from '@/types/AppTypes';

const MenuBar: React.FC = () => {
  const { 
    mode, 
    isLoggedIn, 
    saveFile, 
    loadFile, 
    exportFile, 
    login, 
    logout,
    activeTab 
  } = useAppContext();
  
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  // メニュー項目の定義
  const menuItems: Record<string, MenuItem[]> = {
    file: [
      { id: 'new', label: '新規作成', category: 'file', shortcut: 'Ctrl+N', enabled: mode === 'personal', availableInModes: ['personal'] },
      { id: 'open', label: '開く', category: 'file', shortcut: 'Ctrl+O', enabled: mode === 'personal', availableInModes: ['personal'] },
      { id: 'save', label: '保存', category: 'file', shortcut: 'Ctrl+S', enabled: mode === 'personal', availableInModes: ['personal'] },
      { id: 'save-as', label: '名前を付けて保存', category: 'file', shortcut: 'Ctrl+Shift+S', enabled: mode === 'personal', availableInModes: ['personal'] },
      { id: 'separator1', label: '-', category: 'file', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'export-json', label: 'JSONでエクスポート', category: 'file', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'export-csv', label: 'CSVでエクスポート', category: 'file', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'export-ical', label: 'iCalでエクスポート', category: 'file', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'separator2', label: '-', category: 'file', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'import', label: 'インポート', category: 'file', enabled: mode === 'personal', availableInModes: ['personal'] },
    ],
    edit: [
      { id: 'undo', label: '取り消し', category: 'edit', shortcut: 'Ctrl+Z', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'redo', label: 'やり直し', category: 'edit', shortcut: 'Ctrl+Y', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'separator1', label: '-', category: 'edit', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'add-event', label: 'イベントを追加', category: 'edit', shortcut: 'Ctrl+E', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'separator2', label: '-', category: 'edit', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'reset-position', label: '初期位置', category: 'edit', enabled: activeTab === 'timeline' || activeTab === 'network', availableInModes: ['personal', 'wiki', 'mypage'] },
    ],
    help: [
      { id: 'getting-started', label: 'はじめかた', category: 'help', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'manual', label: '操作方法', category: 'help', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'tips', label: 'ヒント', category: 'help', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'separator1', label: '-', category: 'help', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'feedback', label: 'フィードバック', category: 'help', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'separator2', label: '-', category: 'help', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'version', label: 'バージョン情報', category: 'help', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'about', label: 'このアプリについて', category: 'help', enabled: true, availableInModes: ['personal', 'wiki', 'mypage'] },
    ],
    account: [
      { id: 'mypage', label: 'マイページ', category: 'account', enabled: isLoggedIn, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'separator1', label: '-', category: 'account', enabled: isLoggedIn, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'login', label: 'ログイン', category: 'account', enabled: !isLoggedIn, availableInModes: ['personal', 'wiki', 'mypage'] },
      { id: 'logout', label: 'ログアウト', category: 'account', enabled: isLoggedIn, availableInModes: ['personal', 'wiki', 'mypage'] },
    ],
  };

  const handleMenuClick = (menuId: string) => {
    setActiveMenu(activeMenu === menuId ? null : menuId);
  };

  const handleMenuItemClick = (itemId: string) => {
    setActiveMenu(null);
    
    switch (itemId) {
      case 'new':
        console.log('新規作成');
        break;
      case 'open':
        console.log('ファイルを開く');
        break;
      case 'save':
        saveFile();
        break;
      case 'save-as':
        const filename = prompt('ファイル名を入力してください:');
        if (filename) saveFile(filename);
        break;
      case 'export-json':
        exportFile('json');
        break;
      case 'export-csv':
        exportFile('csv');
        break;
      case 'export-ical':
        exportFile('ical');
        break;
      case 'import':
        console.log('インポート');
        break;
      case 'undo':
        console.log('取り消し');
        break;
      case 'redo':
        console.log('やり直し');
        break;
      case 'add-event':
        console.log('イベントを追加');
        break;
      case 'reset-position':
        console.log('初期位置');
        break;
      case 'getting-started':
        console.log('はじめかた');
        break;
      case 'manual':
        console.log('操作方法');
        break;
      case 'tips':
        console.log('ヒント');
        break;
      case 'feedback':
        console.log('フィードバック');
        break;
      case 'version':
        console.log('バージョン情報');
        break;
      case 'about':
        console.log('このアプリについて');
        break;
      case 'login':
        login();
        break;
      case 'logout':
        logout();
        break;
      default:
        console.log(`Menu item clicked: ${itemId}`);
    }
  };

  const renderMenuItem = (item: MenuItem) => {
    if (item.label === '-') {
      return <hr className="my-1 border-gray-200" key={item.id} />;
    }

    if (!item.availableInModes.includes(mode)) {
      return null;
    }

    return (
      <button
        key={item.id}
        onClick={() => handleMenuItemClick(item.id)}
        disabled={!item.enabled}
        className={`w-full text-left px-3 py-1 text-sm rounded transition-colors ${
          item.enabled
            ? 'hover:bg-gray-100 text-gray-700'
            : 'text-gray-400 cursor-not-allowed'
        }`}
      >
        <div className="flex justify-between items-center">
          <span>{item.label}</span>
          {item.shortcut && (
            <span className="text-xs text-gray-400 ml-4">{item.shortcut}</span>
          )}
        </div>
      </button>
    );
  };

  return (
    <div className="bg-gray-50 border-b border-gray-200 px-4 py-1">
      <div className="flex space-x-4">
        {/* ファイルメニュー */}
        <div className="relative">
          <button
            onClick={() => handleMenuClick('file')}
            className={`px-2 py-1 text-sm rounded transition-colors ${
              activeMenu === 'file' ? 'bg-gray-200' : 'hover:bg-gray-200'
            }`}
          >
            ファイル
          </button>
          {activeMenu === 'file' && (
            <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-50">
              <div className="py-1">
                {menuItems.file.map(renderMenuItem)}
              </div>
            </div>
          )}
        </div>

        {/* 編集メニュー */}
        <div className="relative">
          <button
            onClick={() => handleMenuClick('edit')}
            className={`px-2 py-1 text-sm rounded transition-colors ${
              activeMenu === 'edit' ? 'bg-gray-200' : 'hover:bg-gray-200'
            }`}
          >
            編集
          </button>
          {activeMenu === 'edit' && (
            <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-50">
              <div className="py-1">
                {menuItems.edit.map(renderMenuItem)}
              </div>
            </div>
          )}
        </div>

        {/* ヘルプメニュー */}
        <div className="relative">
          <button
            onClick={() => handleMenuClick('help')}
            className={`px-2 py-1 text-sm rounded transition-colors ${
              activeMenu === 'help' ? 'bg-gray-200' : 'hover:bg-gray-200'
            }`}
          >
            ヘルプ
          </button>
          {activeMenu === 'help' && (
            <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-50">
              <div className="py-1">
                {menuItems.help.map(renderMenuItem)}
              </div>
            </div>
          )}
        </div>

        {/* アカウントメニュー */}
        <div className="relative ml-auto">
          <button
            onClick={() => handleMenuClick('account')}
            className={`px-2 py-1 text-sm rounded transition-colors ${
              activeMenu === 'account' ? 'bg-gray-200' : 'hover:bg-gray-200'
            }`}
          >
            {isLoggedIn ? 'ユーザー' : 'ゲスト'}
          </button>
          {activeMenu === 'account' && (
            <div className="absolute top-full right-0 mt-1 w-32 bg-white border border-gray-200 rounded-md shadow-lg z-50">
              <div className="py-1">
                {menuItems.account.map(renderMenuItem)}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* メニューを閉じるためのオーバーレイ */}
      {activeMenu && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setActiveMenu(null)}
        />
      )}
    </div>
  );
};

export default MenuBar;