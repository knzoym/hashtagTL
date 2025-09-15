# HashtagTimeline アプリケーション要件定義書

## 概要

HashtagTimelineは、出来事（イベント）をハッシュタグで関連付けて管理する年表アプリケーションです。個人利用とWiki（共同編集）の両方に対応し、柔軟な年表作成と視覚化を提供します。

## 基本思想

- **イベント中心設計**: 全ての出来事を`#ハッシュタグ`で分類・関連付け
- **年表 = タグ条件**: 年表はタグの組み合わせによるプリセット条件として定義
- **二重モード運用**: 個人ページ（ファイル単位）とWikiページ（共同編集）を切り替え可能
- **仮登録・仮削除**: 条件に合わないイベントも柔軟に表示制御

## システム構成

### ページ・モード設計

#### 個人ページ
- **特徴**: ファイル単位での編集・保存
- **機能**: 完全なローカル制御、即座の編集反映
- **タブ構成**: Timeline / Network / Table / EventEdit

#### Wikiページ
- **特徴**: 公共データの表示・編集申請
- **機能**: 承認制での共同編集、承認待ちイベントの表示切替
- **追加タブ**: Revision（更新履歴）
- **権限**: ログイン時にWikiから個人ページへのデータ取り込み可能

#### マイページ
- **機能**: 個人ファイルの管理（読み込み・削除・一覧表示）

### UI構成

#### タブ設計

1. **Timeline（年表タブ）**
   - イベント追加・編集
   - タグ検索・フィルタリング
   - 年表作成・管理
   - 仮登録・仮削除操作

2. **Network（ネットワークタブ）**
   - イベント間の関連性を視覚化
   - 一つのイベントから複数年表への分岐を線で表現
   - インタラクティブなノード操作

3. **Table（テーブルタブ）**
   - 年表選択時: 登録/仮登録/仮削除の状態別表示
   - 年表構成タグの管理（追加・削除）
   - 一覧形式での効率的な編集

4. **EventEdit（イベント編集タブ）**
   - イベントの詳細編集
   - 共通タグを持つイベントへのジャンプ機能
   - タグの追加・削除・編集

5. **Revision（更新タブ - Wikiのみ）**
   - 公共データの更新履歴表示
   - 承認・却下の履歴
   - 変更差分の確認

#### モーダル設計

1. **イベントモーダル**
   - 概要表示
   - タグ編集
   - 所属年表管理
   - 詳細編集への遷移

2. **年表モーダル**
   - タイトル・説明編集
   - 日付範囲設定
   - 構成タグ編集
   - 論理条件設定（AND/OR/ADVANCED）

#### メニュー構成

**ファイルメニュー**
- 新規作成 / 開く / 保存 / 名前を付けて保存
- エクスポート（JSON, CSV, iCal）
- インポート（対応形式の自動判別）

**編集メニュー**
- Undo / Redo
- イベント追加
- 表示位置リセット
- 一括操作（選択イベントの操作）

**表示メニュー**
- ズーム操作
- 表示オプション切替
- テーマ変更

**ヘルプメニュー**
- はじめかた / 操作方法 / ヒント集
- フィードバック送信
- バージョン情報 / このアプリについて

**アカウントメニュー（ログイン時）**
- マイページ / プロフィール
- Wiki貢献履歴
- ログアウト

## データ設計

### データベーススキーマ

#### events（出来事）
```sql
create table events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  -- 柔軟な日付表現
  date_precision text check (date_precision in ('year','month','day')) default 'day',
  date_year integer not null,
  date_month integer,
  date_day integer,
  date_display text, -- "1945年8月", "紀元前3世紀頃" など表示用
  hashtags text[] not null default '{}',
  created_by uuid,
  review_status text check (review_status in ('approved','pending','rejected')) default 'approved',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- パフォーマンス向上のためのインデックス
create index idx_events_hashtags on events using gin(hashtags);
create index idx_events_date_year on events(date_year);
create index idx_events_review_status on events(review_status);
```

#### tags（タグマスター）
```sql
create table tags (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  aliases text[] not null default '{}',
  parent_tag_id uuid references tags(id), -- 階層化対応
  tag_type text check (tag_type in ('category','person','place','event_type','period')) default 'category',
  description text,
  created_at timestamptz default now()
);

create index idx_tags_name on tags(name);
create index idx_tags_parent on tags(parent_tag_id);
```

#### timelines（年表プリセット）
```sql
create table timelines (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  tags text[] not null default '{}',
  logic jsonb not null default '{"mode":"AND"}', -- AND / OR / ADVANCED
  date_range jsonb, -- {"start_year": 1945, "end_year": 2000}
  notes text,
  owner_id uuid,
  is_wiki boolean not null default false,
  is_public boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

#### timeline_event_overrides（仮登録・仮削除）
```sql
create table timeline_event_overrides (
  timeline_id uuid not null references timelines(id) on delete cascade,
  event_id uuid not null references events(id) on delete cascade,
  override text not null check (override in ('register','hide')),
  notes text, -- 理由・メモ
  created_at timestamptz default now(),
  primary key (timeline_id, event_id)
);
```

#### event_reviews（Wiki承認管理）
```sql
create table event_reviews (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id),
  reviewer_id uuid not null,
  action text check (action in ('approve','reject','request_changes')) not null,
  comment text,
  created_at timestamptz default now()
);
```

#### user_permissions（権限管理）
```sql
create table user_permissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  permission text not null, -- 'wiki_edit', 'wiki_admin', 'timeline_public'
  resource_type text, -- 'global', 'timeline', 'tag'
  resource_id uuid,
  granted_by uuid,
  created_at timestamptz default now()
);
```

### 表示ロジック

#### 年表イベント表示アルゴリズム

1. **基本条件マッチング**
   - AND年表: `events.hashtags @> timelines.tags`
   - OR年表: `cardinality(array(select unnest(events.hashtags) intersect select unnest(timelines.tags))) > 0`
   - ADVANCED年表: カスタム論理式評価

2. **オーバーライド適用**
   - 仮登録: 条件不一致でも `override='register'` で強制表示
   - 仮削除: 条件一致でも `override='hide'` で非表示

3. **最終表示集合**
   ```
   表示イベント = (条件一致イベント ∪ 仮登録イベント) - 仮削除イベント
   ```

4. **Wiki特別表示**
   - 承認待ち表示: `review_status='pending'` を含める（切替可能）
   - 権限による表示制御

### TypeScript型定義

```typescript
export type Event = {
  id: string;
  title: string;
  description: string;
  date_precision: 'year' | 'month' | 'day';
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

export type TagMaster = {
  id: string;
  name: string;
  aliases: string[];
  parent_tag_id?: string;
  tag_type: 'category' | 'person' | 'place' | 'event_type' | 'period';
  description?: string;
  created_at: string;
};

export type Timeline = {
  id: string;
  title: string;
  description?: string;
  tags: string[];
  logic: { 
    mode: 'AND' | 'OR' | 'ADVANCED'; 
    expr?: string; // ADVANCED時のカスタム論理式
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

export type EventReview = {
  id: string;
  event_id: string;
  reviewer_id: string;
  action: 'approve' | 'reject' | 'request_changes';
  comment?: string;
  created_at: string;
};

export type UserPermission = {
  id: string;
  user_id: string;
  permission: string;
  resource_type?: string;
  resource_id?: string;
  granted_by?: string;
  created_at: string;
};
```

## 技術仕様

### 推奨技術スタック

- **フロントエンド**: React 18+ / TypeScript / TailwindCSS
- **状態管理**: Zustand or Redux Toolkit
- **データベース**: PostgreSQL 14+
- **バックエンド**: Supabase or Next.js API Routes
- **認証**: Supabase Auth or NextAuth.js
- **視覚化**: D3.js or Vis.js（ネットワーク表示）

### パフォーマンス要件

- **検索レスポンス**: 500ms以内（1万イベント規模）
- **年表切替**: 200ms以内
- **ファイル保存**: 1秒以内
- **ネットワーク描画**: 1000ノード以内で滑らか

### セキュリティ要件

- **データ暗号化**: 保存時・転送時
- **入力値検証**: SQL注入・XSS対策
- **権限制御**: ロールベースアクセス制御
- **監査ログ**: 重要操作の記録

## 開発計画

### Phase 1: MVP（個人モード）
- 基本的なイベント管理
- シンプルな年表表示
- ファイル保存・読み込み

### Phase 2: 高度な機能
- ネットワーク表示
- 仮登録・仮削除機能
- インポート・エクスポート

### Phase 3: Wiki機能
- 共同編集機能
- 承認ワークフロー
- 権限管理

### Phase 4: 拡張機能
- モバイル対応
- API提供
- 外部サービス連携

## 運用・保守

### バックアップ戦略
- 日次自動バックアップ
- ユーザーファイルの冗長化
- 災害復旧計画

### 監視・ログ
- アプリケーション性能監視
- エラー追跡
- ユーザー行動分析

---

*この要件定義書は継続的に更新され、開発の進展に合わせて詳細化されます。*