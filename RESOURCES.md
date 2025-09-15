# HashtagTimeline - 開発リソース

## デモ・プロトタイプ

### Vercelデプロイ
- **本番環境**: [URLをここに記載]
- **開発環境**: [URLをここに記載]
- **ステージング**: [URLをここに記載]

### モックアップ画像
- **Figmaデザイン**: [FigmaのURLをここに記載]
- **画面キャプチャ**: ./mockups/フォルダ参照

### デモ開発版
- **vercelアプリ**: [https://hashtag-timeline.vercel.app/]
  - コーディングは参考にしない。基本的な挙動はこれを見本にする

## 開発環境

### ローカル開発
```bash
npm run dev
# または
yarn dev
```

### ビルド・デプロイ
```bash
npm run build
vercel --prod
```

## テストアカウント

### 個人モード
- ローカルストレージ使用（ログイン不要）

### Wikiモード
- **一般ユーザー**: 
  - Email: test@example.com
  - Password: [パスワード]
- **管理者**:
  - Email: admin@example.com
  - Password: [パスワード]

## API仕様

### エンドポイント一覧
- `GET /api/events` - イベント一覧取得
- `POST /api/events` - イベント作成
- `PUT /api/events/:id` - イベント更新
- `DELETE /api/events/:id` - イベント削除

## 参考資料

### 技術ドキュメント
- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)

### デザインシステム
- カラーパレット
- タイポグラフィ
- コンポーネント一覧

---

*このファイルは開発に必要なリソースへのリンクを管理します。*
*更新日: [日付を記載]*