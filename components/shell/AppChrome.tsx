'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { recordPath } from '@/lib/nav-history';
import { BackBar } from './BackButton';
import { isImmersive } from '@/lib/nav';
import { AppRail } from './AppRail';
import { MobileTabBar } from './MobileTabBar';
import { OfflineBar } from '@/components/pwa/OfflineBar';
import { CommandPalette } from './CommandPalette';
import { Kumpel } from '@/components/kumpel/Kumpel';
import { useKumpelAvailable } from '@/lib/kumpel-available';

// The guided lesson players are focused, full-screen modes with their own chrome.
// Everything else gets the app shell: a left rail on desktop, a tab bar on phones.
export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { on: buddy } = useKumpelAvailable();
  // the lesson players count too, so this runs before the early return
  useEffect(() => { recordPath(pathname); }, [pathname]);
  if (isImmersive(pathname)) return <>{children}</>;
  return (
    <div className="flex min-h-[100dvh]">
      <AppRail />
      <div className="flex-1 min-w-0 flex flex-col">
        <OfflineBar />
        {/* with the buddy in the corner, the last content can still scroll clear of it */}
        <main className={'flex-1 w-full ' + (buddy ? 'pb-[calc(140px+env(safe-area-inset-bottom))] md:pb-24' : 'pb-[calc(76px+env(safe-area-inset-bottom))] md:pb-0')}>
          {/* the exam area draws it inside its own light theme */}
          {!pathname.startsWith('/exams') && <BackBar />}
          {children}
        </main>
      </div>
      <MobileTabBar />
      <CommandPalette />
      <Kumpel />
    </div>
  );
}
