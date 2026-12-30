import type { Metadata } from 'next';
import { ProfileView } from '@/components/profile/ProfileView';

export const metadata: Metadata = {
  title: 'Player Profile',
  description:
    'Your Office Arena identity, career stats, scoring trend and match history — saved right in your browser.',
};

export default function ProfilePage() {
  return <ProfileView />;
}
