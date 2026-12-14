# 禁煙作戦

2026/12/12 6:00 開始 → 2026/12/26 6:00 (JST) ゴールの禁煙カウントダウン。ミリ秒単位で表示する。

公開先: https://nishi240masa.github.io/no-smoking-countdown/

## よくある変更

| やりたいこと | 触るファイル |
| --- | --- |
| 開始・ゴール日時、1日の本数・値段のデフォルト | `data/config.json` |
| 回復段階、毎日のサブタイトル、励まし文、買えるもの、判定メッセージ | `data/content.json` |
| 色・フォント・レイアウト | `css/style.css` |
| 画面の文言（見出しなど固定のもの） | `index.html` |

日付を変えたら `npm test` を流すと、サブタイトルの数が日数と合っているかも確認できる。

## 作戦日誌（自分だけが書ける日記）

日記は `data/diary.json` に保存され、ページ上では誰でも読める。書き込みは GitHub の Issue と Actions で行う。ブラウザにトークンは保存しない。

### 書き方

1. ページの「作戦日誌」→「日誌を書く（本人用）」で、日とひとことを入れて「GitHub で送信」
2. GitHub の Issue 作成画面（タイトル `[diary] day 3`、本文がひとこと）が開くので、そのまま Create
3. `.github/workflows/diary.yml` が `data/diary.json` を更新してコミットし、Issue にコメントして閉じる。ページへの反映は1〜2分

GitHub の Issue 画面から直接、タイトル `[diary] day N`・本文にひとことを書いても同じ。本文を `/delete` にするとその日の記録が消える。

### 自分しか書けない理由

- ワークフローは **Issue の作成者がリポジトリの持ち主のときだけ** 実行される（`github.event.issue.user.login == github.repository_owner`）。他人の Issue は無視される。
- 認証は GitHub のログインそのもの。ページ側は Issue 作成画面へのリンクを作るだけなので、盗まれるトークンがない。
- Issue の本文はシェルに埋め込まず環境変数で渡し、`scripts/apply-diary-issue.mjs` が検証してから JSON に書く（日は 1〜14、140字まで、1行）。

### 注意

日記は Actions がコミットするので、ローカルで作業する前は `git pull` しておく。

## ローカルで動かす

データを `fetch` で読むので、`index.html` をダブルクリックで開くと動かない（file:// ではモジュールと JSON が読めない）。

```sh
python3 -m http.server 8000   # または npm start
# → http://localhost:8000
```

## テスト

依存なし（Node.js 20 以上）。

```sh
npm test
```

## 構成

ビルドなし。素の HTML / CSS / ES Modules をそのまま GitHub Pages で配信する。

```
index.html            マークアップのみ
css/style.css         スタイル
data/
  config.json         日時・デフォルト値・ゲーム設定
  content.json        文言・データ
  diary.json          作戦日誌（ページから書き込まれる）
js/
  main.js             起動。JSON を読み、各部品を初期化して毎フレーム更新する
  store.js            localStorage の読み書きと古い保存データの移行
  calc.js             計算（純粋関数）：残り時間、進捗、節約額、回復段階…
  format.js           表示用の整形（純粋関数）：¥表記、経過時間、漢数字…
  diary.js            日誌データのルール（純粋関数）：追加・上書き・削除・Issue の形式
  ui/                 常に表示されている欄
    timer.js            7セグのカウントダウン
    hero.js             ゲージ・進捗率・ステータス・時計
    stats.js            奪還した資源
    recovery.js         身体回復シークエンス
    settings.js         作戦設定フォーム
  features/           ボタンなどで動く仕掛け
    titlecard.js        「第弐日 〇〇」のサブタイトル画面
    breath.js           緊急ボタン（4-7-8呼吸）
    game.js             誘惑殲滅戦
    judge.js            三系統判定
    eastereggs.js       隠しコマンド
    diary.js            作戦日誌の表示と、Issue 作成画面を開くフォーム
  lib/                汎用部品
    modal.js / toast.js / confetti.js
scripts/
  apply-diary-issue.mjs  Actions から呼ばれ、Issue の内容を data/diary.json に書く
.github/workflows/
  diary.yml           持ち主の [diary] Issue → diary.json 更新 → コミット → Issue を閉じる
tests/                calc / format / store の移行 / 日誌データと Issue 形式のテスト
```

### データの流れ

1. `main.js` が `data/*.json` を読み、`createStore()` で保存データを復元する。
2. 全モジュールに `app`（`config`、`content`、`store`、`start`、`goal`）を渡して初期化する。
3. `requestAnimationFrame` で毎フレーム、タイマー・ゲージ・数値を更新する。重い更新は1秒ごと、回復段階は30秒ごと。
4. 計算は `calc.js`、文字列化は `format.js` に寄せている。DOM を触るのは `ui/` と `features/` だけ。

### 保存データ

localStorage の `nosmoke-v2` キーに、開始日時・本数・値段・勝利数・ハイスコアを保存する。
形式を変えるときは `store.js` の `SCHEMA` を上げて、`migrate()` に移行処理を足す。

## 隠しコマンド

- `smoke` と打つ
- コナミコマンド
- 進捗ゲージを5回クリック
