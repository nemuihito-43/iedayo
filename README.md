# Mini Browser PWA

これは ChromeOS で「インストール」できる、軽量な **PWAランチャー** です。  
セキュリティ仕様のため多くのサイトは iframe 埋め込み不可のため、**内蔵ブラウズは行わず**、検索やURLを **新しいタブ** で開きます。

## 機能
- 検索バー（Google / Bing / Brave / DuckDuckGo / YouTube）
- URLまたは検索ワード入力 → 新しいタブで開く
- ローカル保存のショートカット（お気に入り）
- PWAとしてインストール可能（manifest + service worker）

## デプロイ（GitHub Pages）
1. このフォルダの中身を GitHub リポジトリにアップロード
2. GitHub の Settings → Pages → Branch: main / root を選択
3. 数分後に `https://<ユーザー名>.github.io/<リポジトリ名>/` が発行
4. ChromeOS でアクセス → 右上の「インストール」からアプリ追加

## 備考
- `manifest.json` の `start_url` / `scope` は相対パス（"."）なので、サブパスでも動作します。
- Service Worker は最小構成で、アプリのシェル（HTML/JS/アイコン）をキャッシュします。
