# 開発に参加する

不具合は架空の例で再現し、期待した動作と実際の結果をIssueに記載してください。脆弱性は[非公開で報告](SECURITY.md)してください。

1. GitHubのメール設定で非公開用アドレスを確認し、コミット前に git config user.email で設定を確認します。CIは作成者・コミッターのメールと秘密情報のパターンを検査します。CI実行時には既に送信されているため、送信前にも差分を確認してください。
2. Node.js 22で `node --test tests/*.test.cjs` を実行します。取り込み形式の変更には回帰テストを追加します。HUB向け変更では[互換性テスト](README.md#hubとの互換性テスト)も行います。
3. 画面の確認には Playwright 1.56.1 と Chrome を使用します。Linuxでは `npm install --no-save --package-lock=false playwright@1.56.1` の後、`CHROME_PATH=/usr/bin/google-chrome node scripts/browser.cjs` を実行します。
4. Pull Requestに変更目的、検証環境、残る制約を記載してください。配布用のHTMLは外部依存なしで動く状態を保ちます。[利用条件](LICENSING.md)と教材の権利を確認してください。
