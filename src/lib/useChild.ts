import { useCallback, useEffect, useState } from 'react';
import { store, type Child, type Progress } from './data';
import { useFamily } from './family';
import { setVoice } from './voice/voice';

/** Loads one child and their progress. */
export function useChild(childId: string | undefined) {
  const { children, loading } = useFamily();
  const child: Child | undefined = children.find((c) => c.id === childId);
  const [progress, setProgress] = useState<Progress | null>(null);

  // Monty speaks in this child's chosen voice on their screens.
  useEffect(() => setVoice(child?.voice), [child?.voice]);

  const reload = useCallback(async () => {
    if (!childId) return;
    setProgress(await store.getProgress(childId));
  }, [childId]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { child, progress, reload, loading: loading || (child !== undefined && progress === null) };
}
