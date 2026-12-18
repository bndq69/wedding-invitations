import React, { useEffect, useState } from 'react';
import { Bell, BellOff, Loader2 } from 'lucide-react';
import {
  getExistingPushSubscription,
  getPushPublicKey,
  isPushSupported,
  subscribeToPush,
  unsubscribeFromPush,
} from '../utils/pushNotifications';

interface PushToggleButtonProps {
  token: string;
  variant?: 'dark' | 'light';
}

export const PushToggleButton: React.FC<PushToggleButtonProps> = ({
  token,
  variant = 'dark',
}) => {
  const [supported] = useState(() => isPushSupported());
  const [serverEnabled, setServerEnabled] = useState<boolean | null>(null);
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!supported) return;
    let active = true;
    Promise.all([getPushPublicKey(), getExistingPushSubscription()])
      .then(([keyInfo, sub]) => {
        if (!active) return;
        setServerEnabled(keyInfo.enabled);
        setSubscribed(Boolean(sub));
      })
      .catch(() => {
        if (active) setServerEnabled(false);
      });
    return () => {
      active = false;
    };
  }, [supported]);

  if (!supported || serverEnabled === false) {
    return null;
  }

  const handleToggle = async () => {
    setBusy(true);
    setMessage('');
    try {
      if (subscribed) {
        await unsubscribeFromPush(token);
        setSubscribed(false);
        setMessage('تم إيقاف الإشعارات');
      } else {
        await subscribeToPush(token);
        setSubscribed(true);
        setMessage('تم تفعيل الإشعارات بنجاح');
      }
      window.setTimeout(() => setMessage(''), 2500);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'تعذر تحديث حالة الإشعارات');
    } finally {
      setBusy(false);
    }
  };

  const baseClass =
    variant === 'dark'
      ? subscribed
        ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/30'
        : 'bg-white/10 border-white/20 text-[#e7c48a] hover:bg-white/15'
      : subscribed
        ? 'bg-emerald-50 border-emerald-500/40 text-emerald-800 hover:bg-emerald-100'
        : 'bg-white border-black/15 text-slate-800 hover:bg-slate-50';

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleToggle}
        disabled={busy || serverEnabled === null}
        className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 ${baseClass}`}
      >
        {busy ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : subscribed ? (
          <Bell className="w-3.5 h-3.5" />
        ) : (
          <BellOff className="w-3.5 h-3.5" />
        )}
        <span>{subscribed ? 'الإشعارات مفعلة' : 'تفعيل الإشعارات'}</span>
      </button>
      {message && <span className="text-[11px] font-semibold opacity-85">{message}</span>}
    </div>
  );
};
