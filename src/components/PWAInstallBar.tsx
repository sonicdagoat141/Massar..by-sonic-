import React, { useState } from 'react';
import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          compact
            ? 'min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[linear-gradient(135deg,var(--ac),var(--ac2))] px-3.5 py-2 text-xs font-bold text-[#04221a] transition-transform active:scale-95 whitespace-nowrap shrink-0'
            : 'min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,var(--ac),var(--ac2))] px-4 py-2.5 text-sm font-bold text-[#04221a] transition-transform active:scale-95 whitespace-nowrap'
        }
      >
        {isInstallable ? <Download className="h-4 w-4 shrink-0" /> : <Smartphone className="h-4 w-4 shrink-0" />}
        <span>{isInstallable ? 'تثبيت التطبيق · Install' : 'ثبّت كتطبيق · App'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[var(--line)] bg-[var(--s1)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="text-base font-bold text-[var(--tx)]">
                تثبيت مسار كتطبيق على جهازك
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="إغلاق"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[var(--mut)] hover:bg-[var(--s2)] hover:text-[var(--tx)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-3 text-sm leading-relaxed text-[var(--tx)]">
                <p className="text-[var(--mut)]">على الآيفون والآيباد (Safari):</p>
                <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3.5 space-y-2">
                  <div className="flex items-center gap-2">
                    <Share className="h-4 w-4 text-[var(--ac)] shrink-0" />
                    <span>١. اضغط على زر المشاركة (Share) في شريط Safari.</span>
                  </div>
                  <div>٢. اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).</div>
                  <div>٣. اضغط «إضافة» ليظهر التطبيق بأيقونة مستقلة وبدون شريط المتصفح.</div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-sm leading-relaxed text-[var(--tx)]">
                <p className="text-[var(--mut)]">
                  يعمل مسار كتطبيق مستقل بالكامل وبدون إنترنت:
                </p>
                <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3.5 space-y-2">
                  <div>
                    <strong className="text-[var(--ac)]">على أندرويد (Chrome):</strong> افتح قائمة المتصفح (⋮) واختر «تثبيت التطبيق» أو «الإضافة إلى الشاشة الرئيسية».
                  </div>
                  <div>
                    <strong className="text-[var(--ac2)]">على الكمبيوتر (Chrome / Edge):</strong> اضغط على أيقونة التثبيت في شريط العنوان بالأعلى.
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-[var(--s2)] border border-[var(--line)] text-sm font-semibold text-[var(--tx)] hover:border-[var(--ac)]"
            >
              فهمت · Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="mb-3 flex items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-300">
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>وضع عدم الاتصال — بياناتك محفوظة وتعمل محلياً · Offline Mode</span>
    </div>
  );
};
