# glypho

『Message From Aliens』インスパイアの、完全異星語UI・ヒントなしの言語解読ブラウザゲームです。  
ゲーム内のUI・辞書・図解・検証ボタンに人間言語は一切含まれず、プレイヤー自身が書き込むメモだけが人間の言葉になります。解読する文書の内容は、数学・金融・化学・物理・健康・統計の実用的な法則です。

- **Play (GitHub Pages)**: https://kazumaohara.github.io/glypho/

## 構成

```text
glypho/
├── index.html                  # エントリーHTML（人間言語ゼロ）
├── scripts/
│   ├── verify.mjs              # データ整合性・到達可能性・UI言語リーク検査
│   └── build-single.mjs        # 外部依存ゼロの単一HTMLバンドラ
├── src/
│   ├── main.js                 # 起動処理
│   ├── styles/theme.css        # Observatory Slate (Dark) / Archival Parchment (Light)
│   ├── data/
│   │   ├── glyphs.js           # 全SVGグリフ定義と異星語→異星語辞書
│   │   └── chapters/
│   │       ├── index.js        # チャプター一覧（追加はここに1行足すだけ）
│   │       ├── ch1_numbers.js
│   │       ├── ch2_finance.js
│   │       ├── ch3_chemistry.js
│   │       ├── ch4_physics.js
│   │       ├── ch5_health.js
│   │       └── ch6_statistics.js
│   ├── engine/
│   │   ├── storage.js          # localStorage永続化（iframe安全フォールバック・JSON入出力）
│   │   ├── progress.js         # 解放状態・発見済みグリフ・用例インデックス
│   │   └── audio.js            # Web Audio API 効果音
│   └── ui/
│       ├── diagrams.js         # 全図解コンポーネント（内部数値もクリック可能グリフ）
│       └── app.js              # メインUI（文書・辞書・インスペクタ・パズル・エンディング）
```

## コマンド

```bash
npm run verify        # 整合性・リークチェック
npm run build:single  # dist/rosetta-archive.html を生成（依存ゼロ）
npm run dev           # 開発サーバー起動（Vite導入時）
```

## グリフ・チャプターの追加方法

1. **グリフ追加**: `src/data/glyphs.js` の `GLYPHS` 配列に `{ id, group, svg, def }` を追加します。
   - `svg` は `viewBox="0 0 48 48"` の内側マークアップ（`stroke-width="2.6"` 統一）。
   - `def` は既存グリフIDの配列（異星語→異星語辞書定義）。人間言語は入れないでください。
2. **チャプター追加**: `src/data/chapters/ch7_example.js` のように作成し、`src/data/chapters/index.js` に登録します。
   - パズルの `answer` に使うグリフは、必ずその章以前（またはその章の本文・図解・問題文）に登場させてください。
3. **検証と出力**: `npm run verify` を通した後、`npm run build:single` で単一HTMLを再生成します。
