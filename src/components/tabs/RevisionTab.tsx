import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';

interface WikiUpdate {
  id: string;
  type: 'event_added' | 'event_edited' | 'event_approved' | 'event_rejected' | 'timeline_created' | 'timeline_edited';
  title: string;
  description: string;
  author: string;
  timestamp: string;
  status: 'pending' | 'approved' | 'rejected';
}

// サンプルデータ
const sampleUpdates: WikiUpdate[] = [
  {
    id: '1',
    type: 'event_added',
    title: 'イベント「Web3.0の始まり」が追加されました',
    description: 'ブロックチェーン技術の普及に関する新しいイベントが提案されました。',
    author: 'user123',
    timestamp: '2025-09-15T10:30:00Z',
    status: 'pending'
  },
  {
    id: '2',
    type: 'event_approved',
    title: 'イベント「NFTブーム」が承認されました',
    description: '2021年のNFT市場拡大に関するイベントが正式に追加されました。',
    author: 'admin',
    timestamp: '2025-09-15T09:15:00Z',
    status: 'approved'
  },
  {
    id: '3',
    type: 'timeline_created',
    title: '年表「暗号通貨の歴史」が作成されました',
    description: 'ビットコインから最新のDeFiまでを網羅する新しい年表です。',
    author: 'crypto_expert',
    timestamp: '2025-09-14T16:45:00Z',
    status: 'approved'
  },
  {
    id: '4',
    type: 'event_rejected',
    title: 'イベント「量子コンピュータの実用化」が却下されました',
    description: '情報が不十分のため却下されました。より詳細な情報が必要です。',
    author: 'admin',
    timestamp: '2025-09-14T14:20:00Z',
    status: 'rejected'
  },
  {
    id: '5',
    type: 'event_edited',
    title: 'イベント「インターネット商用化」が編集されました',
    description: '1995年のインターネット商用化に関する詳細情報が追加されました。',
    author: 'history_buff',
    timestamp: '2025-09-14T11:30:00Z',
    status: 'approved'
  }
];

const RevisionTab: React.FC = () => {
  const { mode } = useAppContext();
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  // Wikiモードでない場合は表示しない
  if (mode !== 'wiki') {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-center text-gray-500">
          <p className="text-lg font-medium">更新タブ</p>
          <p className="text-sm mt-1">Wikiモードでのみ利用可能です</p>
        </div>
      </div>
    );
  }

  const getTypeIcon = (type: WikiUpdate['type']) => {
    switch (type) {
      case 'event_added': return '➕';
      case 'event_edited': return '✏️';
      case 'event_approved': return '✅';
      case 'event_rejected': return '❌';
      case 'timeline_created': return '📊';
      case 'timeline_edited': return '📝';
      default: return '📝';
    }
  };

  const getStatusColor = (status: WikiUpdate['status']) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: WikiUpdate['status']) => {
    switch (status) {
      case 'pending': return '承認待ち';
      case 'approved': return '承認済み';
      case 'rejected': return '却下';
      default: return '不明';
    }
  };

  const filteredUpdates = sampleUpdates.filter(update => {
    const statusMatch = filter === 'all' || update.status === filter;
    const typeMatch = typeFilter === 'all' || update.type === typeFilter;
    return statusMatch && typeMatch;
  });

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('ja-JP', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* ヘッダー */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">#TLwiki 更新履歴</h2>
            <p className="text-sm text-gray-600 mt-1">公共データの最新の変更を表示しています</p>
          </div>
          
          {/* フィルター */}
          <div className="flex items-center space-x-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mr-2">ステータス:</label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">すべて</option>
                <option value="pending">承認待ち</option>
                <option value="approved">承認済み</option>
                <option value="rejected">却下</option>
              </select>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-700 mr-2">種類:</label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">すべて</option>
                <option value="event_added">イベント追加</option>
                <option value="event_edited">イベント編集</option>
                <option value="event_approved">イベント承認</option>
                <option value="event_rejected">イベント却下</option>
                <option value="timeline_created">年表作成</option>
                <option value="timeline_edited">年表編集</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* 更新リスト */}
      <div className="flex-1 overflow-auto p-4">
        <div className="space-y-3">
          {filteredUpdates.map((update) => (
            <div key={update.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  <div className="text-2xl">{getTypeIcon(update.type)}</div>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="font-medium text-gray-900">{update.title}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(update.status)}`}>
                        {getStatusLabel(update.status)}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-2">{update.description}</p>
                    
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>投稿者: {update.author}</span>
                      <span>{formatTimestamp(update.timestamp)}</span>
                    </div>
                  </div>
                </div>
                
                {/* アクション */}
                {update.status === 'pending' && (
                  <div className="flex items-center space-x-2 ml-4">
                    <button className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition-colors">
                      承認
                    </button>
                    <button className="px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition-colors">
                      却下
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        
        {filteredUpdates.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg font-medium">該当する更新がありません</p>
            <p className="text-sm mt-1">フィルター条件を変更してみてください</p>
          </div>
        )}
      </div>

      {/* フッター */}
      <div className="bg-white border-t border-gray-200 px-4 py-2 flex justify-between items-center text-sm text-gray-600">
        <span>表示中: {filteredUpdates.length}件 / 全{sampleUpdates.length}件</span>
        <span>最終更新: {formatTimestamp(sampleUpdates[0]?.timestamp || new Date().toISOString())}</span>
      </div>
    </div>
  );
};

export default RevisionTab;