// src/types/AppTypes.ts
// アプリケーションの型定義

export type Event = {
  id: string;
  title: string;
  description: string;
  date_precision: 'year' | 'month' | 'day' | 'approximate';
  date_year: number;
  date_month?: number;
  date_day?: number;
  date_display?: string;
  hashtags: string[];
  created_by?: string | null;
  review_status: 'approved' | 'pending' | 'rejected';
  created_at: string;
  updated_at: string;
};

export type Timeline = {
  id: string;
  title: string;
  description?: string;
  tags: string[];
  logic: {
    mode: 'AND' | 'OR' | 'ADVANCED';
    expr?: string;
  };
  date_range?: {
    start_year?: number;
    end_year?: number;
  };
  notes?: string;
  owner_id?: string | null;
  is_wiki: boolean;
  is_public: boolean;
  created_at: string;
  updated_at: string;
};

export type TimelineEventOverride = {
  timeline_id: string;
  event_id: string;
  override: 'register' | 'hide';
  notes?: string;
  created_at: string;
};

// アプリケーションモード
export type AppMode = 'personal' | 'wiki' | 'mypage';

// タブ定義
export type TabType = 'timeline' | 'network' | 'table' | 'event-edit' | 'revision';

// モード別のタブ可視性
export const AVAILABLE_TABS: Record<AppMode, TabType[]> = {
  personal: ['timeline', 'network', 'table', 'event-edit'],
  wiki: ['timeline', 'network', 'table', 'event-edit', 'revision'],
  mypage: ['timeline', 'network', 'table', 'event-edit']
};

// メニュー項目定義
export type MenuCategory = 'file' | 'edit' | 'help' | 'account';

export type MenuItem = {
  id: string;
  label: string;
  category: MenuCategory;
  shortcut?: string;
  enabled: boolean;
  availableInModes: AppMode[];
};

// アプリケーション状態
export interface AppState {
  mode: AppMode;
  activeTab: TabType;
  currentFile?: string;
  isLoggedIn: boolean;
  showPendingEvents: boolean; // Wikiモード用
}