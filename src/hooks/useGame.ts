import { useCallback, useReducer } from 'react';
import { initialStore, reducer, type Action } from '../game/state';

export function useGame() {
  const [store, dispatch] = useReducer(reducer, initialStore);

  const act = useCallback((action: Action) => dispatch(action), []);

  return { store, act };
}

export type UseGame = ReturnType<typeof useGame>;
