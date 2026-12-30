export interface AvatarOption {
  emoji: string;
  label: string;
  color: string;
}

export const AVATARS: AvatarOption[] = [
  { emoji: '🦊', label: 'Fox', color: '#FB923C' },
  { emoji: '🐼', label: 'Panda', color: '#CBD5E1' },
  { emoji: '🦉', label: 'Owl', color: '#A78BFA' },
  { emoji: '🐯', label: 'Tiger', color: '#FBBF24' },
  { emoji: '🐸', label: 'Frog', color: '#4ADE80' },
  { emoji: '🦄', label: 'Unicorn', color: '#F472B6' },
  { emoji: '🐙', label: 'Octopus', color: '#C084FC' },
  { emoji: '🤖', label: 'Robot', color: '#60A5FA' },
  { emoji: '🐺', label: 'Wolf', color: '#94A3B8' },
  { emoji: '🐨', label: 'Koala', color: '#2DD4BF' },
];

export function getAvatar(index: number): AvatarOption {
  return AVATARS[((index % AVATARS.length) + AVATARS.length) % AVATARS.length];
}

export function sanitizeName(raw: string) {
  return raw.replace(/\s+/g, ' ').trim().slice(0, 20);
}

export function validateName(raw: string): string | null {
  const name = sanitizeName(raw);
  if (name.length === 0) return 'Enter a nickname so your team knows who is winning.';
  if (name.length < 2) return 'Nicknames need at least 2 characters.';
  if (!/^[\p{L}\p{N}][\p{L}\p{N} .'_-]*$/u.test(name)) {
    return 'Use letters, numbers, spaces, dots, dashes or underscores.';
  }
  return null;
}

export function suggestAvatar(name: string) {
  if (!name) return Math.floor(Math.random() * AVATARS.length);
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return hash % AVATARS.length;
}
