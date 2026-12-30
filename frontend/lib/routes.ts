import type { RoomStatus } from './types';

export function roomPath(code: string, status: RoomStatus) {
  switch (status) {
    case 'lobby':
      return `/room/${code}`;
    case 'playing':
      return `/game/${code}`;
    case 'results':
      return `/results/${code}`;
    case 'finished':
      return `/tournament/${code}`;
  }
}
