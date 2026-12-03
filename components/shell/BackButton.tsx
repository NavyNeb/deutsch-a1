'use client';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { backFallback } from '@/lib/back-nav';
import { canGoBackInApp } from '@/lib/nav-history';
import { useLocale } from '@/lib/locale-store';
import { t } from '@/lib/ui-strings';

/** Returns to the page you came from; when there is none inside the app, goes to `fallback`. */
export function useGoBack(fallback: string) {
  const router = useRouter();
  return () => (canGoBackInApp() ? router.back() : router.push(fallback));
}

export function BackBar() {
  const pathname = usePathname();
  const fallback = backFallback(pathname);
  if (!fallback) return null;
  return (
    <div className="px-3 md:px-6 pt-3 md:pt-4">
      <BackButton fallback={fallback} />
    </div>
  );
}

function BackButton({ fallback }: { fallback: string }) {
  const { locale } = useLocale();
  const goBack = useGoBack(fallback);
  return (
    <button
      type="button"
      onClick={goBack}
      className="inline-flex items-center gap-1.5 h-11 pl-3 pr-4 rounded-full border border-border-strong bg-transparent text-text text-[14px] font-semibold cursor-pointer transition hover:bg-surface-2"
    >
      <ArrowLeft size={17} strokeWidth={2.2} aria-hidden="true" /> {t('back', locale)}
    </button>
  );
}
