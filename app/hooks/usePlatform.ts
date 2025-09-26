import { useMemo } from "react";

export type Platform = "web" | "windows" | "mac" | "linux" | "android" | "ios";

/**
 * Detects the platform the React app is currently running on.
 * Platforms: 'web', 'windows', 'mac', 'linux', 'android', 'ios'
 *
 * Returns one of: 'web' | 'windows' | 'mac' | 'linux' | 'android' | 'ios'
 */
export default function usePlatform() {
  const platform = useMemo((): Platform => {
    // User agent string (may be spoofed, but good enough for platform detection)
    const ua = navigator.userAgent.toLowerCase();

    // iOS detection: iPhone, iPad, iPod in UA
    const isIOS = /iphone|ipad|ipod/.test(ua);

    // Android detection
    const isAndroid = /android/.test(ua);

    // Desktop OS detection
    const isWindows = /windows/.test(ua);
    const isMac = /macintosh|macintel|macos/.test(ua);
    const isLinux = /linux/.test(ua) && !isAndroid; // Exclude Android (UA contains Linux)

    // Web/mobile browser/PWA (non-Tauri)
    if (isIOS) return "ios";
    if (isAndroid) return "android";
    if (isWindows) return "windows";
    if (isMac) return "mac";
    if (isLinux) return "linux";

    return "web";
  }, []);

  return platform;
}
