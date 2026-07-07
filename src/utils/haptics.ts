export const hapticPatterns = {
  success: [10, 30, 10, 30, 20],
  error: [50, 50, 50],
  warning: [30, 50, 30],
  info: [20],
  light: [10],
  medium: [20],
  heavy: [40],
};

export function triggerHaptic(pattern: keyof typeof hapticPatterns | number | number[]) {
  if (typeof window === 'undefined' || !navigator.vibrate) return;
  
  try {
    if (typeof pattern === 'string' && pattern in hapticPatterns) {
      navigator.vibrate(hapticPatterns[pattern as keyof typeof hapticPatterns]);
    } else {
      navigator.vibrate(pattern as number | number[]);
    }
  } catch (e) {
    // Ignore errors for devices that don't support it
  }
}
