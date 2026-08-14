import { useWindowDimensions } from 'react-native';

/** True once the window is wide enough to show a desktop-style layout (matches Tailwind's `md` breakpoint). */
export function useIsDesktop() {
  const { width } = useWindowDimensions();
  return width >= 768;
}
