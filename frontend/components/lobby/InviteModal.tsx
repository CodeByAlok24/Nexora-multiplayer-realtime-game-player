'use client';

import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Link2, QrCode, Share2, Sparkles } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { toast } from '@/lib/store/uiStore';
import { copyText, formatRoomCode, makeInviteUrl } from '@/lib/utils';

export function InviteModal({
  open,
  onClose,
  code,
  gameName,
}: {
  open: boolean;
  onClose: () => void;
  code: string;
  gameName: string;
}) {
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState<'code' | 'link' | null>(null);

  const inviteUrl = useMemo(() => {
    if (typeof window === 'undefined') return `/join-room?code=${code}`;
    return makeInviteUrl(code);
  }, [code, open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    let active = true;
    setCopied(null);
    QRCode.toDataURL(inviteUrl, {
      width: 520,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#080B18', light: '#F8FAFC' },
    })
      .then((data) => {
        if (active) setQr(data);
      })
      .catch(() => {
        if (active) setQr(null);
      });
    return () => {
      active = false;
    };
  }, [open, inviteUrl]);

  async function handleCopy(kind: 'code' | 'link') {
    const value = kind === 'code' ? code : inviteUrl;
    const ok = await copyText(value);
    if (ok) {
      setCopied(kind);
      toast(kind === 'code' ? 'Room code copied' : 'Invite link copied', 'success');
      window.setTimeout(() => setCopied((current) => (current === kind ? null : current)), 2200);
    } else {
      toast('Copy failed — select the code or link and copy manually.', 'error');
    }
  }

  async function handleShare() {
    if (typeof navigator === 'undefined' || !navigator.share) {
      void handleCopy('link');
      return;
    }
    try {
      await navigator.share({
        title: `Join my ${gameName} arena`,
        text: `Room ${formatRoomCode(code)} is live on Office Arena. Jump in before the timer starts.`,
        url: inviteUrl,
      });
    } catch {
      // User dismissed the share sheet.
    }
  }

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Invite your team"
      description="Drop the link in chat or let them scan the code. No account, no download — they land straight in this lobby."
      size="md"
    >
      <div className="grid gap-5 sm:grid-cols-[200px_minmax(0,1fr)] sm:items-start">
        {/* QR */}
        <div className="mx-auto w-full max-w-[220px] sm:mx-0 sm:max-w-none">
          <div className="relative overflow-hidden rounded-[22px] border border-white/12 bg-[#070B18] p-2.5">
            <div className="relative aspect-square overflow-hidden rounded-[15px] bg-[#F8FAFC] p-3">
              {qr ? (
                <img
                  src={qr}
                  alt={`QR code to join room ${code}`}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <QrCode className="h-10 w-10 animate-pulse text-[#080B18]/40" aria-hidden="true" />
                </div>
              )}
              <span className="pointer-events-none absolute left-4 top-4 h-4 w-4 rounded-tl border-l-2 border-t-2 border-cyan-500/70" aria-hidden="true" />
              <span className="pointer-events-none absolute right-4 top-4 h-4 w-4 rounded-tr border-r-2 border-t-2 border-cyan-500/70" aria-hidden="true" />
              <span className="pointer-events-none absolute bottom-4 left-4 h-4 w-4 rounded-bl border-b-2 border-l-2 border-cyan-500/70" aria-hidden="true" />
              <span className="pointer-events-none absolute bottom-4 right-4 h-4 w-4 rounded-br border-b-2 border-r-2 border-cyan-500/70" aria-hidden="true" />
            </div>
            <div className="flex items-center justify-center gap-2 px-1 pb-1 pt-3">
              <QrCode className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Scan with phone camera
              </span>
            </div>
          </div>
        </div>

        {/* Code + link */}
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Room code
          </p>
          <div className="mt-2 grid min-w-0 grid-cols-[minmax(0,1fr)_48px] items-center gap-2">
            <div className="grid min-w-0 grid-cols-6 items-center rounded-[16px] border border-cyan-300/25 bg-[#070B18]/80 px-2 py-3 shadow-[inset_0_2px_6px_rgba(0,0,0,0.4)] sm:px-3">
              {code.split('').map((digit, index) => (
                <span
                  key={index}
                  className="min-w-0 text-center font-mono text-[20px] font-bold leading-none tabular-nums tracking-[0.01em] text-white sm:text-[24px]"
                >
                  {digit}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => handleCopy('code')}
              aria-label="Copy room code"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] border border-white/12 bg-white/[0.05] text-slate-200 transition hover:border-white/25 hover:bg-white/[0.1] hover:text-white"
            >
              {copied === 'code' ? (
                <Check className="h-5 w-5 text-cyan-300" aria-hidden="true" />
              ) : (
                <Copy className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>

          <p className="mt-5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Invite link
          </p>
          <div className="mt-2 flex items-center gap-2">
            <div className="flex h-[48px] min-w-0 flex-1 items-center gap-2 rounded-[14px] border border-white/[0.1] bg-[#070B18]/70 px-3.5">
              <Link2 className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              <span className="truncate font-mono text-[11.5px] text-slate-300">{inviteUrl}</span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('link')}
              aria-label="Copy invite link"
              className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[14px] border border-white/12 bg-white/[0.05] text-slate-200 transition hover:border-white/25 hover:bg-white/[0.1] hover:text-white"
            >
              {copied === 'link' ? (
                <Check className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Button
              full
              size="md"
              variant="cyan"
              onClick={() => handleCopy('link')}
              icon={copied === 'link' ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            >
              {copied === 'link' ? 'Link copied' : 'Copy invite link'}
            </Button>
            {canNativeShare && (
              <Button
                full
                size="md"
                variant="secondary"
                onClick={() => void handleShare()}
                icon={<Share2 className="h-4 w-4" aria-hidden="true" />}
              >
                Share
              </Button>
            )}
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-[14px] border border-white/[0.07] bg-white/[0.025] px-3.5 py-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-violet-200" aria-hidden="true" />
            <p className="text-[12px] leading-relaxed text-slate-400">
              Teammates can join from any phone, tablet or laptop on the same network. The lobby roster
              updates live as they come in.
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
