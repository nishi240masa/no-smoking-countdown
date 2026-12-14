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

日記は `data/diary.json` に保存され、ページ上では誰でも読める。書けるのは、このリポジトリに書き込めるトークンを持っている人（＝リポジトリの持ち主）だけ。

### 初回だけ：トークンを作ってログインする

1. GitHub で [Fine-grained token を新規作成](https://github.com/settings/personal-access-tokens/new)
   - Repository access：Only select repositories → `no-smoking-countdown`
   - Permissions → Repository permissions → **Contents：Read and write**（他は不要）
   - Expiration：作戦終了後（例：2027年1月末）で十分
2. 公開ページ最下部の「編集者ログイン」にトークンを貼る
3. 「作戦日誌」の欄に入力フォームが出る。日を選んで、ひとことを書いて「記録する」

- 記録すると GitHub API 経由で `data/diary.json` にコミットされる（コミットメッセージ `diary: 第N日`）。公開ページへの反映は1分ほど。
- ひとことを空にして保存すると、その日の記録が消える。
- トークンはその端末のブラウザ（localStorage）にだけ保存され、`api.github.com` 以外には送られない。スマホと PC で使うなら、それぞれでログインする。
- トークンが漏れたら、GitHub の Settings → Developer settings → Personal access tokens から削除すれば即無効になる。

### 注意

日記はブラウザから直接コミットされるので、ローカルで作業する前は `git pull` しておく。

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
  diary.js            日誌データのルール（純粋関数）：追加・上書き・削除・文字数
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
    diary.js            作戦日誌の表示・ログイン・書き込み
  lib/                汎用部品
    modal.js / toast.js / confetti.js
    github.js           GitHub API で JSON ファイルを読み書きする
tests/                calc / format / store の移行 / 日誌データのテスト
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
