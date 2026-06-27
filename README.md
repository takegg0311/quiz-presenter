# quiz-presenter

三択（最大四択）クイズの投影用Webページ。HTML+CSS+JSの静的ページとして動作し、出題モードと解説モードを切り替えながらイベント会場で進行できる。

## ディレクトリ構成

```
quiz-presenter/
├── data/
│   ├── quiz_sample.csv # CSVフォーマットのサンプル（git管理対象）
│   ├── quiz.csv        # クイズ原データ（git管理対象外、運用者が配置・編集する）
│   └── quizData.js     # quiz.csvから生成されるJSデータ（git管理対象外）
├── scripts/
│   └── build-quiz-data.js  # quiz.csv → quizData.js の変換スクリプト
├── index.html
├── css/
│   └── style.css       # 配色はすべて:rootのCSS変数で管理
├── js/
│   └── app.js           # モード管理・キーボード操作・描画ロジック
└── .gitignore
```

## セットアップ・起動方法

1. `data/quiz_sample.csv` を参考に `data/quiz.csv` を作成し、クイズ内容を用意する（後述のCSVフォーマット参照。`quiz.csv` はgit管理対象外）
2. CSVをJSデータに変換する
   ```
   node scripts/build-quiz-data.js
   ```
   `data/quizData.js` が生成・更新される
3. `index.html` をブラウザで開く（`<script>`タグでJSを読み込む構成のため、`file://`で直接開いても、簡易HTTPサーバー経由でも動作する）
   ```
   python3 -m http.server 8000
   ```

クイズ内容を更新した場合は、`quiz.csv` 編集後に必ず変換スクリプトを再実行すること。

## CSVフォーマット（data/quiz.csv、サンプルはdata/quiz_sample.csv）

| 列名 | 内容 |
| --- | --- |
| question | 問題文 |
| choice1〜choice4 | 選択肢（順番は表示順と一致。3択にする場合はchoice4を空欄にする） |
| answer | 正解の選択肢番号（1〜4） |
| explanation | 解説文 |

カンマや改行を含む値はダブルクォートで囲む。

## 操作方法

### 画面操作
- 画面上半分：問題文（左詰め・上揃え）
- 画面下半分：選択肢（3択は縦並び、4択は2×2のグリッド）
- 画面下部のボタン：「← 前へ」「解説」「次へ →」

### キーボード操作
| キー | 動作 |
| --- | --- |
| → / Space | 次の問題へ |
| ← | 前の問題へ |
| Enter / M | 解説モードのトグル |
| Escape | 解説モードを閉じて出題モードに戻る |

問題を前後に移動すると、解説モードは自動的に出題モードへリセットされる。

### モード
- **出題モード**：問題文と選択肢のみを表示
- **解説モード**：出題モード表示の上に解説モーダルを重ねて表示。正解の選択肢をハイライトし、正解の番号・選択肢テキスト、解説文を表示する。モーダル右上の「閉じる」ボタンでも出題モードに戻れる

## 配色のカスタマイズ

[css/style.css](css/style.css) の `:root` 内のCSS変数を編集することで配色を変更できる（白背景・黒文字が初期値）。

```css
:root {
  --bg-color: #ffffff;
  --text-color: #000000;
  --choice-bg-color: #f5f5f5;
  --choice-border-color: #333333;
  --correct-color: #2e7d32;
  --correct-bg-color: #e8f5e9;
  --overlay-bg-color: rgba(0, 0, 0, 0.15);
  --modal-bg-color: #fff9e6;
}
```
