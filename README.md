## プロダクト概要

空いている日時を可視化するツール。
LINKを踏んだ人が、空いてる日時を予約できる。
また、予約される側の機能として、
とある日時に募集の公開や募集していないを設定できる。
なお、予約者の名前や内容は公開されないようにする。

UIとしては、週で管理し、縦軸に時間、横軸に日付である。

## アーキテクチャ

## 開発手順

1. Supabase CLIをローカル環境にセットアップ
1. Supabaseセットアップ
1. 環境変数設定
1. Supabase接続
1. 認証（ログイン）
1. DB設計
1. RLS設定
1. 予約機能実装
1. デプロイ（Vercel）

## Supabaseセットアップ

### 用途

DB・認証・RLSをコードで管理できるようにするためのツール。
CLIなしだと、テーブル作成、RLSをポチポチ行い、変更履歴は残らない。また、チーム共有するとなった場合、ローカルでは難しく、属人化、再現不能である。

### 注意点

#### CLIを使うべきか提供されているDocker Composeのどちらかを使うべきか

- CLIを使うべき場合
  ローカル開発用にSupabaseを手は役再現しつつ、マイグレーションや設定をプロジェクトに紐づけて管理すための構成

- 提供されているDocker Composeを使うべき場合
  Superbase自体を自社サーバーや自分のクラウド上で継続的に自己ホストしたいとき。
  ※開発用の代替えではなく、運用方式の選択

### CLIコマンド

初期化
`npx supabase init`

起動
`npx supabase start`

停止
`npx supabase stop`

※ Docker Desktopを起動している必要あり
※ 公式ドキュメントでは`supabase stop`と先頭にsupabaseが書かれているが、グローバルインストールされていなければ、実行できない。その場合npxを先頭につける。

公式DOC
https://supabase.com/docs/guides/local-development/cli/getting-started?queryGroups=platform&platform=npm
