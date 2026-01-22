# GitHubアップロード手順

カジパス料金見積もりツールをGitHubにアップロードする手順です。

## アップロードするファイル

以下のファイルをGitHubにアップロードします：

1. ✅ `index.html` - メインのHTMLファイル
2. ✅ `style.css` - スタイルシート
3. ✅ `script.js` - JavaScriptファイル（GAS URLは未設定のまま）
4. ✅ `README.md` - プロジェクト説明
5. ✅ `Code.gs` - Google Apps Scriptコード（参考用）
6. ✅ `GAS設定手順.md` - GAS設定手順書
7. ✅ `.gitignore` - Git除外ファイル設定

## 手順1: GitHubリポジトリの作成

### 方法A: GitHubウェブサイトで作成（推奨）

1. [GitHub](https://github.com)にログイン
2. 右上の **+** ボタンをクリック → **New repository** を選択
3. リポジトリ情報を入力：
   - **Repository name**: `kajipass-estimate-tool`（任意の名前）
   - **Description**: 「カジパス料金見積もりツール」
   - **Public** または **Private** を選択
   - **Initialize this repository with a README** はチェックを外す（既にREADME.mdがあるため）
4. **Create repository** をクリック

### 方法B: GitHub CLIで作成

```bash
gh repo create kajipass-estimate-tool --public --description "カジパス料金見積もりツール"
```

## 手順2: ファイルをアップロード

### 方法A: GitHubウェブサイトでアップロード（簡単）

1. 作成したリポジトリのページで **uploading an existing file** をクリック
2. ファイルをドラッグ＆ドロップまたは **choose your files** で選択：
   - `index.html`
   - `style.css`
   - `script.js`
   - `README.md`
   - `Code.gs`
   - `GAS設定手順.md`
   - `.gitignore`
3. ページ下部の **Commit changes** をクリック
4. コミットメッセージを入力（例：「初回コミット：カジパス料金見積もりツール」）
5. **Commit changes** をクリック

### 方法B: Gitコマンドでアップロード（上級者向け）

ターミナルで以下のコマンドを実行：

```bash
# 1. プロジェクトフォルダに移動
cd /Users/nozomi/Desktop/見積もり

# 2. Gitリポジトリを初期化
git init

# 3. ファイルをステージング
git add index.html style.css script.js README.md Code.gs GAS設定手順.md .gitignore

# 4. 初回コミット
git commit -m "初回コミット：カジパス料金見積もりツール"

# 5. リモートリポジトリを追加（YOUR_USERNAMEとYOUR_REPO_NAMEを置き換え）
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# 6. メインブランチに設定
git branch -M main

# 7. GitHubにプッシュ
git push -u origin main
```

## 手順3: GitHub Pagesで公開（オプション）

GitHub PagesでWebサイトとして公開する場合：

1. リポジトリのページで **Settings** をクリック
2. 左メニューから **Pages** を選択
3. **Source** で **Deploy from a branch** を選択
4. **Branch** で **main** を選択、**/ (root)** を選択
5. **Save** をクリック
6. 数分待つと、公開URLが表示されます
   - 例：`https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/`

## 手順4: GAS URLの設定（本番環境用）

GitHub Pagesで公開した後、本番環境でGASを使用する場合：

1. Google Apps Scriptを設定（`GAS設定手順.md` を参照）
2. GASのWebアプリURLを取得
3. GitHubリポジトリで `script.js` を編集
4. `GAS_WEB_APP_URL` を実際のURLに変更
5. 変更をコミット＆プッシュ

**注意**: GAS URLは機密情報ではないため、公開リポジトリに含めても問題ありませんが、必要に応じて環境変数を使用することもできます。

## ファイル構成の確認

アップロード後、リポジトリには以下のファイルが含まれていることを確認してください：

```
kajipass-estimate-tool/
├── .gitignore
├── README.md
├── index.html
├── style.css
├── script.js
├── Code.gs
└── GAS設定手順.md
```

## トラブルシューティング

### ファイルがアップロードされない場合

- ファイルサイズが100MBを超えていないか確認
- `.gitignore` で除外されていないか確認

### GitHub Pagesが表示されない場合

- `index.html` がリポジトリのルートにあることを確認
- Settings > Pages で正しいブランチが選択されているか確認
- 数分待ってから再度アクセス

## 次のステップ

1. ✅ GitHubにファイルをアップロード
2. ⬜ GitHub Pagesで公開（オプション）
3. ⬜ Google Apps Scriptを設定（`GAS設定手順.md` を参照）
4. ⬜ `script.js` のGAS URLを設定
5. ⬜ 動作確認
