# Future Ideas

## track/note の動的追加・削除

### notes の持ち方

`track.atoms.notes` を静的配列（`NoteAtoms[]`）から `PrimitiveAtom<NoteAtoms[]>` に変える。

### 操作 API

action atom として提供する：

```ts
track.atoms.addNote; // WritableAtom<null, [NoteInit], void>
track.atoms.removeNote; // WritableAtom<null, [NoteAtoms], void>
```

内部実装のイメージ：

```ts
// createTrack クロージャ内
const notesAtom = atom<NoteAtoms[]>(initialNotes);
const disposeMap = new Map<NoteAtoms, () => void>();

const addNote = atom(null, (get, set, init: NoteInit) => {
  const note = createNote(init, deps, store);
  disposeMap.set(note.atoms, note.dispose);
  set(notesAtom, [...get(notesAtom), note.atoms]);
});

const removeNote = atom(null, (get, set, target: NoteAtoms) => {
  disposeMap.get(target)?.();
  disposeMap.delete(target);
  set(
    notesAtom,
    get(notesAtom).filter((n) => n !== target),
  );
});
```

`disposeMap` は atom ではなくクロージャ内の変数として持つため、外部からは見えない。

### アクセス

`notesAtom` を直接読めば `NoteAtoms` に1段階で辿り着ける：

```ts
const notes = store.get(notesAtom); // NoteAtoms[]
const noteActiveAtom = notes[i].active;
```

### splitAtom は使わない

splitAtom を使うと各ノートが `PrimitiveAtom<NoteAtoms>` になり、アクセスに1段階余分にかかる。

- action atom の中で `notesAtom` の配列操作も一緒に書けるため、splitAtom の dispatch API を使う必要がない
- 追加・削除時の既存ノートの再レンダーは `React.memo` で代替できる

### track の動的追加・削除も同様の設計で対応できる
