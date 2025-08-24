#!/bin/bash

echo "🚀 EC商品画像生成システム - テスト環境セットアップ"
echo "=================================================="

# Node.jsのバージョンチェック
echo "📋 Node.jsバージョンチェック..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.jsがインストールされていません"
    echo "   Node.jsをインストールしてください: https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v)
echo "✅ Node.js $NODE_VERSION がインストールされています"

# 依存関係のインストール
echo "📦 依存関係をインストール中..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ 依存関係のインストールが完了しました"
else
    echo "❌ 依存関係のインストールに失敗しました"
    exit 1
fi

# テストデータの初期化
echo "🗄️ テストデータを初期化中..."
curl -X POST http://localhost:3000/api/reset-test-data > /dev/null 2>&1 || echo "⚠️ サーバーが起動していないため、テストデータの初期化をスキップします"

echo ""
echo "🎉 セットアップが完了しました！"
echo ""
echo "📝 次のコマンドでテストサーバーを起動できます："
echo "   npm start"
echo ""
echo "📝 または開発モードで起動（ファイル変更時に自動再起動）："
echo "   npm run dev"
echo ""
echo "🌐 アクセス先："
echo "   - メインアプリ: http://localhost:3000"
echo "   - ログイン画面: http://localhost:3000/login.html"
echo "   - 管理画面: http://localhost:3000/admin.html"
echo ""
echo "👤 テストアカウント："
echo "   - 管理者: admin / admin123"
echo "   - マネージャー: manager / manager123"
echo "   - 一般ユーザー: user / user123"
echo ""
echo "🔄 テストデータリセット："
echo "   curl -X POST http://localhost:3000/api/reset-test-data"
echo "" 