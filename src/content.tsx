import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { config as defaults } from './config';
import { CONTENT_ROW, supabase } from './supabase';

export type Photo = { src: string; caption: string };
export type Content = {
  name: string;
  from: string;
  heroPhotos: [Photo, Photo];
  memories: Photo[];
  letter: { greeting: string; paragraphs: string[]; signoff: string; signature: string };
  reasons: string[];
  wishes: string[];
};

/** deep-mutable copy of config.ts, used as the base layer */
export const DEFAULT_CONTENT: Content = JSON.parse(JSON.stringify(defaults));

const DRAFT_KEY = 'bday-content-draft';
/**
 * cloud   – Supabase configured (.env.local): shared across all devices, live updates
 * files   – no Supabase, running `npm run dev`: Save writes public/content.json
 * browser – no Supabase, hosted static site: Save keeps a draft in this browser only
 */
export type Mode = 'cloud' | 'files' | 'browser';
export const MODE: Mode = supabase ? 'cloud' : import.meta.env.DEV ? 'files' : 'browser';
export const CAN_WRITE_FILES = MODE === 'files';

/** merge a partial / older-shape object over the defaults so missing fields never crash a page */
export function normalize(raw: unknown): Content {
  const d = DEFAULT_CONTENT;
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Content>;
  const str = (v: unknown, f: string) => (typeof v === 'string' ? v : f);
  const strs = (v: unknown, f: string[]) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : f);
  const photo = (v: unknown, f: Photo): Photo => {
    const p = (v && typeof v === 'object' ? v : {}) as Partial<Photo>;
    return { src: str(p.src, f.src), caption: str(p.caption, f.caption) };
  };
  const hero = Array.isArray(r.heroPhotos) ? r.heroPhotos : [];
  const l = (r.letter ?? {}) as Partial<Content['letter']>;
  return {
    name: str(r.name, d.name),
    from: str(r.from, d.from),
    heroPhotos: [photo(hero[0], d.heroPhotos[0]), photo(hero[1], d.heroPhotos[1])],
    memories: Array.isArray(r.memories) ? r.memories.map((m) => photo(m, { src: '', caption: '' })) : d.memories,
    letter: {
      greeting: str(l.greeting, d.letter.greeting),
      paragraphs: strs(l.paragraphs, d.letter.paragraphs),
      signoff: str(l.signoff, d.letter.signoff),
      signature: str(l.signature, d.letter.signature),
    },
    reasons: strs(r.reasons, d.reasons),
    wishes: strs(r.wishes, d.wishes),
  };
}

function readDraft(): Content | null {
  try {
    const s = localStorage.getItem(DRAFT_KEY);
    return s ? normalize(JSON.parse(s)) : null;
  } catch {
    return null;
  }
}

export type SaveResult = { ok: boolean; where: 'cloud' | 'file' | 'browser'; error?: string };

type Ctx = {
  mode: Mode;
  content: Content;
  published: Content; // the shared/published content, without any local draft
  hasDraft: boolean;
  save: (c: Content) => Promise<SaveResult>;
  discardDraft: () => void;
  // cloud-mode auth (always null/false in the other modes)
  user: User | null;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<string | null>; // returns an error message or null
  signOut: () => Promise<void>;
};

const ContentCtx = createContext<Ctx | null>(null);

export function ContentProvider({ children }: { children: ReactNode }) {
  const [published, setPublished] = useState<Content>(DEFAULT_CONTENT);
  const [draft, setDraft] = useState<Content | null>(null);
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // initial load: content.json (bundled fallback) → Supabase row (cloud) or local draft (browser)
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await fetch('content.json', { cache: 'no-store' });
        if (r.ok) {
          const j = await r.json();
          if (alive) setPublished(normalize(j));
        }
      } catch { /* no content.json — use config.ts */ }

      if (supabase) {
        const { data, error } = await supabase.from('site_content').select('data').eq('id', CONTENT_ROW).maybeSingle();
        if (alive && !error && data) setPublished(normalize(data.data));
        if (error) console.warn('[content] Supabase load failed, using fallback content:', error.message);
      } else if (MODE === 'browser') {
        if (alive) setDraft(readDraft());
      }
      if (alive) setReady(true);
    })();
    return () => { alive = false; };
  }, []);

  // cloud: live updates when content is saved from any device
  useEffect(() => {
    if (!supabase) return;
    const sb = supabase;
    const ch = sb
      .channel('site-content')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_content', filter: `id=eq.${CONTENT_ROW}` }, (payload) => {
        const row = payload.new as { data?: unknown } | null;
        if (row?.data) setPublished(normalize(row.data));
      })
      .subscribe();
    return () => { sb.removeChannel(ch); };
  }, []);

  // cloud: track login + admin status
  useEffect(() => {
    if (!supabase) return;
    const sb = supabase;
    const check = async (u: User | null) => {
      setUser(u);
      if (!u) return setIsAdmin(false);
      const { data } = await sb.from('admins').select('user_id').eq('user_id', u.id).maybeSingle();
      setIsAdmin(!!data);
    };
    sb.auth.getSession().then(({ data }) => check(data.session?.user ?? null));
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => { check(session?.user ?? null); });
    return () => sub.subscription.unsubscribe();
  }, []);

  const save = useCallback(async (c: Content): Promise<SaveResult> => {
    if (supabase) {
      const { error } = await supabase
        .from('site_content')
        .upsert({ id: CONTENT_ROW, data: c, updated_at: new Date().toISOString() });
      if (error) {
        const denied = /row-level security|permission|42501/i.test(error.message + (error.code ?? ''));
        return { ok: false, where: 'cloud', error: denied ? 'Not allowed — this login is not in the admins table.' : error.message };
      }
      setPublished(c);
      return { ok: true, where: 'cloud' };
    }
    if (MODE === 'files') {
      try {
        const res = await fetch('/__admin/content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Birthday-Admin': '1' },
          body: JSON.stringify(c, null, 2),
        });
        if (!res.ok) throw new Error(await res.text());
        setPublished(c);
        return { ok: true, where: 'file' };
      } catch (e) {
        return { ok: false, where: 'file', error: String(e) };
      }
    }
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(c));
      setDraft(c);
      return { ok: true, where: 'browser' };
    } catch {
      return { ok: false, where: 'browser', error: 'Browser storage is full or blocked — try fewer/smaller photos, or use Export.' };
    }
  }, []);

  const discardDraft = useCallback(() => {
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
    setDraft(null);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) return 'Supabase is not configured';
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? error.message : null;
  }, []);

  const signOut = useCallback(async () => {
    await supabase?.auth.signOut();
  }, []);

  if (!ready) return null;
  return (
    <ContentCtx.Provider
      value={{ mode: MODE, content: draft ?? published, published, hasDraft: !!draft, save, discardDraft, user, isAdmin, signIn, signOut }}
    >
      {children}
    </ContentCtx.Provider>
  );
}

export function useContentStore() {
  const c = useContext(ContentCtx);
  if (!c) throw new Error('useContentStore must be used inside <ContentProvider>');
  return c;
}

export const useContent = () => useContentStore().content;

/** letter greeting may contain NAME as a placeholder */
export const fillName = (s: string, name: string) => s.replace(/\bNAME\b/g, name);
