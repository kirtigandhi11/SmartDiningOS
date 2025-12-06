/**
 * Browser Compatibility Utilities
 * Provides feature detection and fallbacks for cross-browser support
 */

/**
 * Check if backdrop-filter is supported
 */
export function supportsBackdropFilter(): boolean {
  if (typeof window === 'undefined') return false;
  return CSS.supports('backdrop-filter', 'blur(1px)') || 
         CSS.supports('-webkit-backdrop-filter', 'blur(1px)');
}

/**
 * Check if CSS Grid is supported
 */
export function supportsGrid(): boolean {
  if (typeof window === 'undefined') return true;
  return CSS.supports('display', 'grid');
}

/**
 * Check if Flexbox is supported
 */
export function supportsFlexbox(): boolean {
  if (typeof window === 'undefined') return true;
  return CSS.supports('display', 'flex');
}

/**
 * Check if IntersectionObserver is supported
 */
export function supportsIntersectionObserver(): boolean {
  if (typeof window === 'undefined') return false;
  return 'IntersectionObserver' in window;
}

/**
 * Check if the browser is mobile
 */
export function isMobile(): boolean {
  if (typeof window === 'undefined') return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
}

/**
 * Check if the browser is iOS
 */
export function isIOS(): boolean {
  if (typeof window === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

/**
 * Check if the browser is Chrome
 */
export function isChrome(): boolean {
  if (typeof window === 'undefined') return false;
  return /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor);
}

/**
 * Check if the browser is Safari
 */
export function isSafari(): boolean {
  if (typeof window === 'undefined') return false;
  return /Safari/.test(navigator.userAgent) && /Apple Computer/.test(navigator.vendor);
}

/**
 * Check if the browser is Firefox
 */
export function isFirefox(): boolean {
  if (typeof window === 'undefined') return false;
  return /Firefox/.test(navigator.userAgent);
}

/**
 * Get browser name
 */
export function getBrowserName(): string {
  if (typeof window === 'undefined') return 'unknown';
  if (isChrome()) return 'chrome';
  if (isSafari()) return 'safari';
  if (isFirefox()) return 'firefox';
  if (/Edge/.test(navigator.userAgent)) return 'edge';
  return 'unknown';
}

/**
 * Apply backdrop blur fallback class
 */
export function getBackdropBlurClass(): string {
  return supportsBackdropFilter() 
    ? 'backdrop-blur-sm' 
    : 'backdrop-blur-fallback';
}

