import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { DEFAULT_CONTENT, normalize, useContentStore, type Content, type Photo } from '../content';
import { uploadPhoto } from '../photoUpload';
import { setUnlocked } from '../unlock';
import './editor.css';

type Tab = 'general' | 'photos' | 'memories' | 'letter' | 'reasons' | 'wishes';
const TABS: { id: Tab; label: string }[] = [
  { id: 'general', label: '🎀 General' },
  { id: 'photos', label: '🖼️ Home photos' },
  { id: 'memories', label: '📸 Memories' },
  { id: 'letter', label: '💌 Letter' },
  { id: 'reasons', label: '💗 Reasons' },
  { id: 'wishes', label: '🎂 Wishes' },
];

const move = <T,>(arr: T[], i: number, d: number) => {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const a = [...arr];
  [a[i], a[j]] = [a[j], a[i]];
  return a;
};

/** login / admin gate for cloud mode; other modes go straight to the panel */
export default function Editor() {
  const { mode, user, isAdmin, signOut } = useContentStore();
  if (mode === 'cloud' && !user) return <Login />;
  if (mode === 'cloud' && !isAdmin) {
    return (
      <div className="editor ed-login">
        <h1>Not an editor yet</h1>
        <p>
          You're signed in as <b>{user!.email}</b>, but this account isn't in the <code>admins</code> table. Run the last
          statement in <code>supabase/setup.sql</code> with this email, then reload.
        </p>
        <button className="ed-btn ghost" onClick={signOut}>Sign out</button>
      </div>
    );
  }
  return <EditorPanel />;
}

function Login() {
  const nav = useNavigate();
  const { signIn } = useContentStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="editor ed-login">
      <h1>Birthday editor 🔒</h1>
      <p className="ed-mode">Sign in with the admin account you created in Supabase.</p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setErr(await signIn(email.trim(), password));
          setBusy(false);
        }}
      >
        <Field label="Email">
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Password">
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        {err && <p className="ed-status err">{err}</p>}
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="ed-btn primary" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <button className="ed-btn ghost" type="button" onClick={() => nav('/')}>Back to site</button>
        </div>
      </form>
    </div>
  );
}

function EditorPanel() {
  const nav = useNavigate();
  const { mode, user, content, hasDraft, save, discardDraft, signOut } = useContentStore();
  const [draft, setDraft] = useState<Content>(content);
  const [tab, setTab] = useState<Tab>('general');
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<{ kind: 'ok' | 'err' | 'info'; msg: string } | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  // re-sync if the stored content changes underneath us (e.g. draft discarded)
  useEffect(() => {
    if (!dirty) setDraft(content);
  }, [content]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const update = (fn: (c: Content) => Content) => {
    setDraft((c) => fn(c));
    setDirty(true);
    setStatus(null);
  };

  const doSave = async () => {
    const r = await save(draft);
    if (r.ok) {
      setDirty(false);
      setStatus({
        kind: 'ok',
        msg:
          r.where === 'cloud'
            ? 'Saved ✓ — live on every device now.'
            : r.where === 'file'
              ? 'Saved to public/content.json ✓ — rebuild & deploy to publish.'
              : 'Saved in this browser only ✓ — use Export to share it.',
      });
    } else setStatus({ kind: 'err', msg: r.error ?? 'Save failed' });
    return r.ok;
  };

  const preview = async () => {
    if (dirty && !(await doSave())) return;
    setUnlocked();
    nav('/home');
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'content.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const importJson = async (f: File | undefined) => {
    if (!f) return;
    try {
      const next = normalize(JSON.parse(await f.text()));
      update(() => next);
      setStatus({ kind: 'info', msg: `Imported ${f.name} — press Save to keep it.` });
    } catch {
      setStatus({ kind: 'err', msg: 'That file is not valid content JSON.' });
    }
  };

  return (
    <div className="editor">
      <header className="ed-header">
        <div>
          <h1>Birthday editor 🔒</h1>
          <p className="ed-mode">
            {mode === 'cloud'
              ? `Cloud mode (signed in as ${user?.email}): Save updates every device instantly.`
              : mode === 'files'
                ? 'Dev mode: Save writes public/content.json and uploads go to public/photos/.'
                : 'Hosted mode (Supabase not configured): Save stores a draft in this browser only.'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          {mode === 'cloud' && <button className="ed-btn ghost" onClick={signOut}>Sign out</button>}
          <button className="ed-btn ghost" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/'))}>✕ Close</button>
        </div>
      </header>

      <nav className="ed-tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </nav>

      <section className="ed-body">
        {tab === 'general' && (
          <>
            <Field label="Birthday person's name" hint="Shown in titles and banners. NAME in the letter is replaced with this.">
              <input value={draft.name} onChange={(e) => update((c) => ({ ...c, name: e.target.value }))} />
            </Field>
            <Field label="From" hint="Signed at the bottom of the Wishes page.">
              <input value={draft.from} onChange={(e) => update((c) => ({ ...c, from: e.target.value }))} />
            </Field>
          </>
        )}

        {tab === 'photos' && (
          <div className="ed-photo-grid">
            {draft.heroPhotos.map((p, i) => (
              <PhotoCard
                key={i}
                title={i === 0 ? 'Top photo' : 'Bottom photo'}
                photo={p}
                onChange={(np) => update((c) => {
                  const h = [...c.heroPhotos] as Content['heroPhotos'];
                  h[i] = np;
                  return { ...c, heroPhotos: h };
                })}
                onError={(msg) => setStatus({ kind: 'err', msg })}
              />
            ))}
          </div>
        )}

        {tab === 'memories' && (
          <>
            <div className="ed-photo-grid">
              {draft.memories.map((p, i) => (
                <PhotoCard
                  key={i}
                  title={`Memory ${i + 1}`}
                  photo={p}
                  onChange={(np) => update((c) => ({ ...c, memories: c.memories.map((m, j) => (j === i ? np : m)) }))}
                  onRemove={() => update((c) => ({ ...c, memories: c.memories.filter((_, j) => j !== i) }))}
                  onMove={(d) => update((c) => ({ ...c, memories: move(c.memories, i, d) }))}
                  onError={(msg) => setStatus({ kind: 'err', msg })}
                />
              ))}
            </div>
            <BulkAdd
              onAdd={(srcs) => update((c) => ({ ...c, memories: [...c.memories, ...srcs.map((src) => ({ src, caption: '' }))] }))}
              onEmpty={() => update((c) => ({ ...c, memories: [...c.memories, { src: '', caption: '' }] }))}
              onError={(msg) => setStatus({ kind: 'err', msg })}
            />
          </>
        )}

        {tab === 'letter' && (
          <>
            <Field label="Greeting" hint="Use NAME to insert the name automatically.">
              <input value={draft.letter.greeting} onChange={(e) => update((c) => ({ ...c, letter: { ...c.letter, greeting: e.target.value } }))} />
            </Field>
            <StringList
              label="Paragraphs"
              multiline
              items={draft.letter.paragraphs}
              onChange={(paragraphs) => update((c) => ({ ...c, letter: { ...c.letter, paragraphs } }))}
              addLabel="+ Add paragraph"
            />
            <Field label="Sign-off">
              <input value={draft.letter.signoff} onChange={(e) => update((c) => ({ ...c, letter: { ...c.letter, signoff: e.target.value } }))} />
            </Field>
            <Field label="Signature">
              <input value={draft.letter.signature} onChange={(e) => update((c) => ({ ...c, letter: { ...c.letter, signature: e.target.value } }))} />
            </Field>
          </>
        )}

        {tab === 'reasons' && (
          <StringList label="Reasons (one sticky note each)" items={draft.reasons} onChange={(reasons) => update((c) => ({ ...c, reasons }))} addLabel="+ Add reason" />
        )}

        {tab === 'wishes' && (
          <StringList label="Wishes (shown after the candles are blown out)" items={draft.wishes} onChange={(wishes) => update((c) => ({ ...c, wishes }))} addLabel="+ Add wish" />
        )}
      </section>

      <footer className="ed-bar">
        {status && <span className={`ed-status ${status.kind}`}>{status.msg}</span>}
        {!status && dirty && <span className="ed-status info">Unsaved changes</span>}
        <div className="ed-actions">
          <button className="ed-btn ghost" onClick={exportJson} title="Download content.json">⬇ Export</button>
          <button className="ed-btn ghost" onClick={() => importRef.current?.click()} title="Load a content.json">⬆ Import</button>
          <input ref={importRef} type="file" accept="application/json,.json" hidden onChange={(e) => { importJson(e.target.files?.[0]); e.target.value = ''; }} />
          {hasDraft && (
            <button className="ed-btn ghost" onClick={() => { discardDraft(); setDirty(false); setStatus({ kind: 'info', msg: 'Browser draft discarded.' }); }}>
              Discard browser draft
            </button>
          )}
          <button
            className="ed-btn ghost"
            onClick={() => { update(() => normalize(DEFAULT_CONTENT)); setStatus({ kind: 'info', msg: 'Reset to placeholders — press Save to keep it.' }); }}
          >
            Reset to placeholders
          </button>
          <button className="ed-btn ghost" onClick={preview}>👀 Save &amp; preview</button>
          <button className="ed-btn primary" onClick={doSave} disabled={!dirty}>💾 Save</button>
        </div>
      </footer>
    </div>
  );
}

/* ── pieces ─────────────────────────────────────────── */

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="ed-field">
      <span className="ed-label">{label}</span>
      {children}
      {hint && <span className="ed-hint">{hint}</span>}
    </label>
  );
}

function StringList({ label, items, onChange, addLabel, multiline }: { label: string; items: string[]; onChange: (v: string[]) => void; addLabel: string; multiline?: boolean }) {
  return (
    <div className="ed-field">
      <span className="ed-label">{label} · {items.length}</span>
      {items.map((it, i) => (
        <div className="ed-row" key={i}>
          <span className="ed-num">{i + 1}</span>
          {multiline ? (
            <textarea rows={3} value={it} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
          ) : (
            <input value={it} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
          )}
          <div className="ed-row-btns">
            <button onClick={() => onChange(move(items, i, -1))} disabled={i === 0} aria-label="Move up">↑</button>
            <button onClick={() => onChange(move(items, i, 1))} disabled={i === items.length - 1} aria-label="Move down">↓</button>
            <button onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Remove">🗑</button>
          </div>
        </div>
      ))}
      <button className="ed-btn ghost add" onClick={() => onChange([...items, ''])}>{addLabel}</button>
    </div>
  );
}

function PhotoCard({
  title, photo, onChange, onRemove, onMove, onError,
}: {
  title: string;
  photo: Photo;
  onChange: (p: Photo) => void;
  onRemove?: () => void;
  onMove?: (d: number) => void;
  onError: (msg: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const pick = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    try {
      onChange({ ...photo, src: await uploadPhoto(f) });
    } catch (e) {
      onError(`Upload failed: ${e instanceof Error ? e.message : e}`);
    } finally {
      setBusy(false);
    }
  };
  const embedded = photo.src.startsWith('data:');

  return (
    <div className="ed-photo">
      <div className="ed-photo-head">
        <b>{title}</b>
        <div className="ed-row-btns">
          {onMove && <button onClick={() => onMove(-1)} aria-label="Move earlier">←</button>}
          {onMove && <button onClick={() => onMove(1)} aria-label="Move later">→</button>}
          {onRemove && <button onClick={onRemove} aria-label="Remove">🗑</button>}
        </div>
      </div>
      <button
        className={`ed-drop ${over ? 'over' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}
      >
        {busy ? <span>Uploading…</span> : photo.src ? <img src={photo.src} alt="" /> : <span>Click or drop a photo</span>}
      </button>
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
      <input placeholder="Caption" value={photo.caption} onChange={(e) => onChange({ ...photo, caption: e.target.value })} />
      <div className="ed-src">
        {embedded ? (
          <span className="ed-hint">embedded image (browser draft)</span>
        ) : (
          <input placeholder="or a path / URL, e.g. photos/us.jpg" value={photo.src} onChange={(e) => onChange({ ...photo, src: e.target.value })} />
        )}
        {photo.src && <button className="ed-link" onClick={() => onChange({ ...photo, src: '' })}>clear</button>}
      </div>
    </div>
  );
}

function BulkAdd({ onAdd, onEmpty, onError }: { onAdd: (srcs: string[]) => void; onEmpty: () => void; onError: (m: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    const out: string[] = [];
    for (const f of Array.from(files)) {
      try {
        out.push(await uploadPhoto(f));
      } catch (e) {
        onError(`${f.name}: ${e instanceof Error ? e.message : e}`);
      }
    }
    onAdd(out);
    setBusy(false);
  };
  return (
    <div className="ed-bulk">
      <button className="ed-btn primary" onClick={() => ref.current?.click()} disabled={busy}>
        {busy ? 'Uploading…' : '+ Add photos (select many)'}
      </button>
      <button className="ed-btn ghost" onClick={onEmpty}>+ Add empty frame</button>
      <input ref={ref} type="file" accept="image/*" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
    </div>
  );
}
