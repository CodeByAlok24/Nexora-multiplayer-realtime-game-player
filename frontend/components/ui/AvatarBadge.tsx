import { getAvatar } from '@/lib/identity';
import { cn } from '@/lib/utils';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const BOX: Record<AvatarSize, string> = {
  xs: 'h-7 w-7 rounded-[9px] text-[14px]',
  sm: 'h-9 w-9 rounded-[11px] text-[17px]',
  md: 'h-11 w-11 rounded-[13px] text-[21px]',
  lg: 'h-14 w-14 rounded-[17px] text-[27px]',
  xl: 'h-[72px] w-[72px] rounded-[22px] text-[36px]',
};

export function AvatarBadge({
  avatar,
  size = 'md',
  className,
  glow = true,
}: {
  avatar: number;
  size?: AvatarSize;
  className?: string;
  glow?: boolean;
}) {
  const option = getAvatar(avatar);
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative inline-flex shrink-0 select-none items-center justify-center border leading-none',
        BOX[size],
        className,
      )}
      style={{
        background: `linear-gradient(155deg, ${option.color}3d 0%, rgba(12,17,36,0.92) 68%)`,
        borderColor: `${option.color}5c`,
        boxShadow: glow
          ? `inset 0 1px 0 rgba(255,255,255,0.14), 0 8px 24px -12px ${option.color}cc`
          : 'inset 0 1px 0 rgba(255,255,255,0.1)',
      }}
    >
      <span className="translate-y-[1px]">{option.emoji}</span>
    </span>
  );
}
