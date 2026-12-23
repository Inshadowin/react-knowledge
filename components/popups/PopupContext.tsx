import { createContext, useContext, useMemo, useRef } from 'react';
import type { ReactNode } from 'react';

export type PopupRef = { readonly current: HTMLElement | null };
export type PopupRefs = readonly [PopupRef, PopupRef];

type PopupContextValue = {
  register: (refs: PopupRefs) => () => void;
  getStack: () => PopupRefs[];
};

const PopupContext = createContext<PopupContextValue | null>(null);

const eventIncludes = (event: MouseEvent | TouchEvent, ref: PopupRef) => {
  const node = ref.current;
  return (
    !!node &&
    (node.contains(event.target as Node) || event.composedPath().includes(node))
  );
};

export const needsClose = (
  stack: PopupRefs[],
  refs: PopupRefs,
  event: MouseEvent | TouchEvent
) => {
  const index = stack.indexOf(refs);
  const ownAndChildRefs = index === -1 ? [refs] : stack.slice(index);

  return !ownAndChildRefs.some(popupRefs =>
    popupRefs.some(ref => eventIncludes(event, ref))
  );
};

export const usePopupContext = () => useContext(PopupContext);

export const PopupContextProvider = ({ children }: { children: ReactNode }) => {
  const stackRef = useRef<PopupRefs[]>([]);

  const value = useMemo<PopupContextValue>(
    () => ({
      register: refs => {
        stackRef.current = [...stackRef.current, refs];

        return () => {
          stackRef.current = stackRef.current.filter(entry => entry !== refs);
        };
      },
      getStack: () => stackRef.current,
    }),
    []
  );

  return (
    <PopupContext.Provider value={value}>{children}</PopupContext.Provider>
  );
};
