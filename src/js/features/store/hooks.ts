import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from 'react-redux';

import type { AppDispatch, RootState } from './index';

// Typed wrappers around react-redux's hooks. Prefer these over the untyped
// `useSelector`/`useDispatch` so selectors are checked against RootState and
// thunks/actions are dispatched with the correct type.
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
