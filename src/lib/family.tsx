import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { identify } from './analytics';
import { setPrivateWords } from './voice/voice';
import { store, type Child, type Parent } from './data';

interface Family {
  loading: boolean;
  parent: Parent | null;
  children: Child[];
  refresh: () => Promise<void>;
  /** Which setup step the parent still needs: 1–5, or 'done'. */
  setupStep: 1 | 2 | 3 | 4 | 5 | 'done';
}

const FamilyContext = createContext<Family | null>(null);

export function FamilyProvider({ children: content }: { children: ReactNode }) {
  const [state, setState] = useState<{ loading: boolean; parent: Parent | null; children: Child[] }>({
    loading: true,
    parent: null,
    children: [],
  });

  const refresh = useCallback(async () => {
    try {
      const parent = await store.currentParent();
      const kids = parent ? await store.listChildren() : [];
      identify(parent?.id ?? null);
      setPrivateWords(kids.map((k) => k.nickname));
      setState({ loading: false, parent, children: kids });
    } catch (e) {
      console.error(e);
      setState({ loading: false, parent: null, children: [] });
    }
  }, []);

  useEffect(() => {
    refresh();
    return store.onAuthChange(() => {
      refresh();
    });
  }, [refresh]);

  const { parent, children } = state;
  const setupStep: Family['setupStep'] = !parent
    ? 1
    : !parent.consentGivenAt
      ? 2
      : children.length === 0
        ? 3
        : !parent.plan
          ? 4
          : !parent.pinHash
            ? 5
            : 'done';

  return <FamilyContext.Provider value={{ ...state, refresh, setupStep }}>{content}</FamilyContext.Provider>;
}

export function useFamily() {
  const f = useContext(FamilyContext);
  if (!f) throw new Error('useFamily outside FamilyProvider');
  return f;
}
