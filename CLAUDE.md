# CLAUDE.md

## プロジェクト概要

Jotai ベースの軽量ステップシーケンサーライブラリ。すべての状態・操作を atom で表現する設計で、React・Vanilla JavaScript の両方で利用できる。

## 構成

モノレポ構成。パッケージマネージャーは Bun。

```
lib/    # npm パッケージ本体 (@y11i-3d/step-sequencer)
demo/   # Next.js デモアプリ（GitHub Pages にデプロイ）
docs/   # 設計メモ
```

## lib/

### 主要ファイル

| ファイル                    | 役割                                                         |
| --------------------------- | ------------------------------------------------------------ |
| `src/sequencer.ts`          | コア。BPM・進捗・トラックを管理。`createSequencer` を export |
| `src/track.ts`              | トラック。ノートのトリガーを集約して `track.trigger` を発火  |
| `src/note.ts`               | ノート。progress が position に達したら `trigger` を発火     |
| `src/react/useSequencer.ts` | `createSequencer` の React ラッパー。ライフサイクル管理込み  |

### 設計思想

**すべての状態・操作を atom で表現する。**

`createSequencer` / `createTrack` / `createNote` はそれぞれ `atoms` を返す。外部からの操作はすべて atom の read/write 経由で行う。React に限らず Vanilla JS からも同様に扱える。

```ts
import { createStore } from "jotai";
import { createSequencer } from "@y11i-3d/step-sequencer";

const store = createStore();
const sequencer = createSequencer({ bpm: 120, stepsPerMeasure: 8, tracks }, store);

store.get(sequencer.atoms.bpm);                              // 状態の読み取り
store.set(sequencer.atoms.tick, deltaTime);                  // 操作（action atom への write）
store.sub(sequencer.atoms.tracks[0].trigger, () => { ... }); // イベント購読（signal atom）
```

#### React

`useSequencer` は `createSequencer` の atoms をそのまま返す。Jotai の React フック（`useAtomValue` / `useSetAtom`）とそのまま組み合わせて使える。`dispose` はフック内部で管理し、外部に公開しない。

```ts
const store = useStore();
const sequencerAtoms = useSequencer({ bpm: 120, stepsPerMeasure: 8, tracks });

useAtomValue(sequencerAtoms.bpm);                              // 状態の読み取り（再レンダーに使う）
store.set(sequencerAtoms.tick, deltaTime);                     // 操作（action atom への write）
store.sub(sequencerAtoms.tracks[0].trigger, () => { ... });    // イベント購読（signal atom）
```

### 階層構造

```
createSequencer
  └── createTrack × N
        └── createNote × M
```

各レイヤーが `{ dispose, atoms }` を返す。`dispose` は idempotent（disposed フラグで二重実行を防ぐ）。

### ビルド

```bash
cd lib
bun run build  # dist/ に出力
```

## demo/

Next.js + Tailwind CSS + GSAP + Leva。`lib` を workspace 参照で使用。

`StepSequencer.tsx` が `useSequencer` の使用例として機能する。

## docs/

- [future-ideas.md](docs/future-ideas.md) — 将来的な実装アイデアの設計メモ
