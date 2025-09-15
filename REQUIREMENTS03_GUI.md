# REQUIREMENTS03_GUI.md
# GUI設計要件・仕様書

## 概要
Timeline Wiki (#TL)アプリケーションにおけるGUI（Graphical User Interface）要素の設計要件と実装仕様を定義する。

---

## 1. 全体レイアウト構造

### 1.1 基本レイアウト
```
┌─────────────────────────────────────────────────────────────┐
│ Header (ロゴ・ファイル情報・タブ・モード切替・ユーザーメニュー) │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  [SearchPanel]                               [AddButton]    │
│  検索窓・タグ表示                                FAB         │
│  └─左上固定                                   └─右上固定     │
│                                                             │
│                    Main Content                             │
│                 (Timeline/Network/Table等)                 │
│                                                             │
│                                                             │
│                                                             │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. 検索パネル (SearchPanel)

### 3.1 配置・サイズ
- 位置: 左上固定 (`top: 20px, left: 20px`)
- 幅: 200px
- z-index: 30

### 3.2 構成要素
1. **検索入力フィールド**
   - プレースホルダー: "タグやキーワードで検索"
   - スタイル: `border: 1px solid #d1d5db`, `borderRadius: 6px`

2. **タグ表示エリア**
   - セクションタイトル: "関連タグ"
   - タグチップ: `backgroundColor: '#c8eaeeff'`, `color: '#1b5f65ff'`

3. **年表作成ボタン**
   - 背景色: `#319ca5ff`
   - テキスト: "年表を作成"

### 3.3 スタイル仕様
```css
.searchPanel {
  background-color: #f5f5f3;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  padding: 16px;
}
```

---

## 3. フローティングアクションボタン (FAB)

### 4.1 AddButton (イベント追加)
- **配置**: 右上 (`top: 40px, right: 70px`)
- **スタイル**: 
  ```css
  {
    backgroundColor: '#e29548ff',
    color: 'white',
    padding: '8px 16px',
    borderRadius: '6px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  }
  ```

---

## 4. ボタンコンポーネント仕様

### 4.1 Button.js バリアント
```javascript
const BUTTON_VARIANTS = {
  primary: { backgroundColor: '#3b82f6', color: 'white' },
  secondary: { backgroundColor: '#6b7280', color: 'white' },
  outline: { backgroundColor: 'transparent', border: '1px solid #d1d5db' },
  danger: { backgroundColor: '#ef4444', color: 'white' },
  success: { backgroundColor: '#10b981', color: 'white' },
  ghost: { backgroundColor: 'transparent' }
};
```

### 4.2 サイズバリエーション
- `small`: padding '6px 12px', fontSize '12px'
- `medium`: padding '8px 16px', fontSize '14px'  
- `large`: padding '12px 24px', fontSize '16px'

### 4.3 状態管理
- `loading`: ローディングスピナー表示
- `disabled`: opacity 0.5, cursor 'not-allowed'
- `hover`: 背景色の変化とトランジション

---

## 5. 入力フィールド (Input)

### 5.1 基本入力フィールド
```css
{
  width: '100%',
  padding: '8px 12px',
  border: '1px solid #d1d5db',
  borderRadius: '6px',
  fontSize: '14px',
  transition: 'border-color 0.2s',
  boxSizing: 'border-box'
}
```

### 5.2 検索入力 (SearchInput)
- プレフィックス: 🔍 アイコン
- サフィックス: ✕ クリアボタン (値がある時のみ表示)
- type: 'search'

### 5.3 テキストエリア (TextArea)
- rows: デフォルト 4
- resize: 'vertical' (縦方向のみリサイズ可能)
- minHeight: 計算値 `${rows * 24 + 16}px`

### 5.4 フィードバック要素
- **エラーメッセージ**: color '#ef4444', fontSize '12px'
- **ヒントテキスト**: color '#6b7280', fontSize '12px'
- **必須マーカー**: color '#ef4444', "*" 表示

---

## 6. モーダル・ダイアログ

### 6.1 イベントモーダル
- **コンテンツ**: タイトル編集、日付編集、説明表示、タグ管理、年表管理
- **アクション**: 編集へ移行、仮削除、削除

### 6.2 年表モーダル  
- **コンテンツ**: タイトル編集、日付編集、メモ編集、タグ管理
- **アクション**: 保存、キャンセル

### 6.3 共通仕様
- z-index: 1000
- 背景オーバーレイ: rgba(0,0,0,0.5)
- モーダルボックス: 背景白、角丸、ドロップシャドウ

---

## 7. テーブル・リスト表示

### 7.1 テーブルスタイル (TableTab)
- ヘッダー: `backgroundColor: '#f9fafb'`, 固定
- 行: 交互背景色 (zebra striping)
- ソート可能列: カーソルポインター、ソートアイコン

### 7.2 年表チップ表示
- 登録済み: `backgroundColor: '#10b981'`
- 仮登録: `backgroundColor: '#f59e0b'`
- 仮削除: `backgroundColor: '#ef4444'`

### 7.3 リビジョン表示 (RevisionTab)
- カード形式: 白背景、ボーダー、角丸
- 状態表示: 
  - 承認待ち: ⏳ `backgroundColor: '#fef3c7'`
  - 承認済み: ✅ `backgroundColor: '#d1fae5'`
  - 却下済み: ❌ `backgroundColor: '#fee2e2'`
  - 自動承認: 🤖 `backgroundColor: '#ede9fe'`

---

## 8. アクセシビリティ・UX要件

### 8.1 キーボードナビゲーション
- Tab順序: 検索パネル → メインコンテンツ → FAB
- Enterキー: ボタン実行、フォーム送信
- Escapeキー: モーダル・ドロップダウン閉じる

### 8.2 レスポンシブ対応
- SearchPanelの幅調整 (狭い画面では縮小)
- FABの配置調整 (重複回避)

### 8.3 フィードバック
- ローディング状態: スピナー、文字変更
- 成功・エラー: トースト通知またはアラート
- ホバー効果: 色変化、透明度変更

### 8.4 パン操作対応
- `.no-pan` クラス: パン操作を無効化するUI要素に適用
- 対象: SearchPanel、FloatingUI、Modal

---

## 9. 色彩・デザインシステム

### 9.1 カラーパレット
```css
:root {
  --primary-blue: #3b82f6;
  --primary-teal: #319ca5ff;
  --primary-orange: #e29548ff;
  --gray-50: #f9fafb;
  --gray-100: #f3f4f6;
  --gray-200: #e5e7eb;
  --gray-300: #d1d5db;
  --gray-500: #6b7280;
  --gray-700: #374151;
  --gray-900: #1f2937;
  --success-green: #10b981;
  --warning-yellow: #f59e0b;
  --danger-red: #ef4444;
}
```

### 9.2 タイポグラフィ
- **見出し**: 16px-24px, font-weight: 600
- **本文**: 14px, font-weight: 400
- **小見出し**: 13px, font-weight: 500
- **キャプション**: 12px, font-weight: 400

### 9.3 シャドウ・エフェクト
- **軽いシャドウ**: `0 1px 2px rgba(0,0,0,0.1)`
- **標準シャドウ**: `0 4px 6px rgba(0,0,0,0.1)`
- **強いシャドウ**: `0 4px 12px rgba(0,0,0,0.15)`

---

## 10. パフォーマンス・最適化要件

### 10.1 レンダリング最適化
- 大量データ: 仮想スクロール適用
- 画像遅延読み込み: LazyLoading
- 条件レンダリング: 不要なDOM生成回避

### 10.2 操作性向上
- デバウンス: 検索入力（300ms）
- スロットリング: スクロール・リサイズイベント
- キャッシュ: API結果の適切な保持

---

このGUI設計要件書は、Timeline Wikiアプリケーションの一貫したユーザーインターフェース実装の指針となる。新機能追加時は本書の要件に準拠し、既存コンポーネントとの整合性を保つこと。
