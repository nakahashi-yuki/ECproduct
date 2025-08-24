# 🧪 EC商品画像生成システム - テスト環境

このディレクトリには、EC商品画像生成システムのテスト環境が含まれています。

## 🚀 クイックスタート

### 1. 依存関係のインストール
```bash
npm install
```

### 2. テストサーバーの起動
```bash
npm start
```

### 3. ブラウザでアクセス
- **メインアプリ**: http://localhost:3000
- **ログイン画面**: http://localhost:3000/login.html
- **管理画面**: http://localhost:3000/admin.html

## 👤 テストアカウント

| ユーザー | ユーザー名 | パスワード | 権限 |
|---------|-----------|-----------|------|
| 管理者 | admin | admin123 | 全権限 |
| マネージャー | manager | manager123 | 店舗管理 |
| 一般ユーザー | user | user123 | 画像生成 |

## 🧪 テスト機能

### 認証システム
- ✅ ログイン/ログアウト
- ✅ セッション管理
- ✅ 権限ベースアクセス制御

### 画像生成機能
- ✅ プロンプト入力
- ✅ 店舗別固定プロンプト
- ✅ 追加プロンプト機能
- ✅ リアルタイムプレビュー
- ✅ 1-5枚同時生成
- ✅ 進捗表示

### 管理機能
- ✅ ユーザー管理（CRUD）
- ✅ 店舗管理（CRUD）
- ✅ 権限マトリクス管理
- ✅ 統計ダッシュボード

### 履歴管理
- ✅ 画像生成履歴
- ✅ ダウンロード統計
- ✅ 履歴表示・管理

### 著作権チェック
- ✅ 法的リスク評価
- ✅ プロンプト分析
- ✅ 改善提案

## 🔧 開発モード

ファイル変更時に自動再起動する開発モード：
```bash
npm run dev
```

## 📊 API エンドポイント

### 認証・ユーザー管理
- `GET /tables/users` - ユーザー一覧取得
- `POST /tables/users` - ユーザー作成
- `PUT /tables/users/:id` - ユーザー更新
- `DELETE /tables/users/:id` - ユーザー削除

### 店舗管理
- `GET /tables/stores` - 店舗一覧取得
- `POST /tables/stores` - 店舗作成
- `PUT /tables/stores/:id` - 店舗更新
- `DELETE /tables/stores/:id` - 店舗削除

### 権限管理
- `GET /tables/user_store_permissions` - 権限一覧取得
- `POST /tables/user_store_permissions` - 権限作成
- `DELETE /tables/user_store_permissions/:id` - 権限削除

### 画像生成
- `POST /api/generate-image` - 画像生成（モック）

### 履歴・統計
- `GET /tables/image_history` - 画像生成履歴
- `POST /tables/image_history` - 履歴保存
- `GET /tables/download_stats` - ダウンロード統計
- `POST /tables/download_stats` - 統計保存

### テスト用
- `GET /api/test` - サーバー状態確認
- `POST /api/reset-test-data` - テストデータリセット

## 🗄️ テストデータ

### 初期ユーザー
- **admin**: システム管理者（全権限）
- **manager**: 店舗マネージャー（店舗管理権限）
- **user**: 一般ユーザー（画像生成権限）

### 初期店舗
- **Fashion Boutique**: ファッション専門店
- **Lifestyle Gallery**: ライフスタイル商品店
- **Tech Hub**: テクノロジー商品店

### 権限マトリクス
各ユーザーは全ての店舗にアクセス可能：
- admin: 全店舗で管理者権限
- manager: 全店舗で書き込み権限
- user: 全店舗で読み取り権限

## 🔄 データリセット

テストデータを初期状態にリセット：
```bash
curl -X POST http://localhost:3000/api/reset-test-data
```

## 🐛 トラブルシューティング

### ポート3000が使用中
```bash
# ポート3000を使用しているプロセスを確認
lsof -i :3000

# プロセスを終了
kill -9 <PID>
```

### 依存関係エラー
```bash
# node_modulesを削除して再インストール
rm -rf node_modules package-lock.json
npm install
```

### サーバーが起動しない
```bash
# Node.jsバージョン確認
node -v

# ログ確認
npm start
```

## 📝 テストシナリオ

### 1. 基本機能テスト
1. ログイン（各アカウントでテスト）
2. 店舗選択
3. 画像生成
4. 履歴確認
5. ログアウト

### 2. 管理機能テスト
1. 管理者でログイン
2. ユーザー管理（作成・編集・削除）
3. 店舗管理（作成・編集・削除）
4. 権限設定
5. 統計確認

### 3. 権限テスト
1. 各権限レベルでログイン
2. アクセス可能な機能を確認
3. 制限される機能を確認

### 4. 著作権チェックテスト
1. 画像生成後に法的リスク評価
2. 各種プロンプトでのリスク確認
3. 改善提案の確認

## 🎯 次のステップ

1. **実際のAI API統合**: OpenAI DALL-E 3、Midjourney API等
2. **データベース統合**: PostgreSQL、MySQL等
3. **本番環境デプロイ**: Docker、AWS、GCP等
4. **セキュリティ強化**: JWT、HTTPS、API認証等

## 📞 サポート

テスト環境に関する質問や問題がある場合は、開発チームまでお問い合わせください。 