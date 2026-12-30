'use client';

import type { Player, Room, RoomSettings, RoomStatus } from '@/lib/types';
import type { PublicRoomChallenge, RoundResult } from '@/lib/types';

const API_URL = (process.env.NEXT_PUBLIC_ARENA_API_URL ?? 'http://localhost:4000').replace(/\/$/, '');
const SESSION_KEY = 'office-arena:guest-session';

export interface BackendPlayer {
  id: string;
  name: string;
  avatar: number;
  color: string;
  isHost: boolean;
  joinedAt: number;
  connected: boolean;
  score: number;
  wins: number;
  correctCount: number;
  totalResponseMs: number;
}

export interface BackendRound {
  roundIndex: number;
  startedAt: number;
  deadlineAt: number;
  challenge: PublicRoomChallenge;
  answeredPlayerIds: string[];
}

export interface BackendSnapshot {
  code: string;
  hostId: string;
  settings: RoomSettings;
  players: BackendPlayer[];
  status: RoomStatus;
  createdAt: number;
  updatedAt: number;
  revision: number;
  currentRound: number;
  round: BackendRound | null;
  history: Array<RoundResult & { answerLabel: string; challenge: PublicRoomChallenge }>;
  finishedAt: number | null;
}

interface SavedSession {
  guestKey: string;
  playerId: string;
  nickname: string;
  token: string;
  avatar: number;
}

export class ArenaApiError extends Error {
  constructor(readonly code: string, message: string, readonly status = 0) {
    super(message);
    this.name = 'ArenaApiError';
  }
}

export async function ensureGuestSession(nickname: string, avatar: number): Promise<SavedSession> {
  const saved = readSession();
  // Guest tokens identify a stable player. Names and avatars are sent with
  // room create/join requests, so profile edits should not rotate the socket
  // token and disconnect the current player from a live round.
  if (saved && tokenIsFresh(saved.token)) return saved;
  const guestKey = saved?.guestKey ?? randomGuestKey();
  const response = await fetch(`${API_URL}/api/sessions/guest`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ guestKey, nickname, avatar }),
    cache: 'no-store',
  });
  const payload = await readPayload<{ token: string; player: { playerId: string; nickname: string } }>(response);
  const next: SavedSession = { guestKey, playerId: payload.player.playerId, nickname: payload.player.nickname, token: payload.token, avatar };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
  sessionStorage.setItem('office-arena:player-id', next.playerId);
  return next;
}

export async function createRoomRequest(
  session: SavedSession,
  body: { nickname: string; avatar: number; settings: RoomSettings },
) {
  const response = await fetch(`${API_URL}/api/rooms`, {
    method: 'POST',
    headers: authHeaders(session.token),
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  return readPayload<BackendSnapshot>(response);
}

export async function getRoomRequest(session: SavedSession, code: string) {
  const response = await fetch(`${API_URL}/api/rooms/${encodeURIComponent(code)}`, {
    headers: authHeaders(session.token),
    cache: 'no-store',
  });
  return readPayload<BackendSnapshot>(response);
}

export async function joinRoomRequest(session: SavedSession, code: string, nickname: string, avatar: number) {
  const response = await fetch(`${API_URL}/api/rooms/${encodeURIComponent(code)}/join`, {
    method: 'POST',
    headers: authHeaders(session.token),
    body: JSON.stringify({ code, nickname, avatar }),
    cache: 'no-store',
  });
  return readPayload<BackendSnapshot>(response);
}

export interface ClientServerEvents {
  'room:snapshot': (snapshot: BackendSnapshot) => void;
  'room:closed': (payload: { code: string; reason: string }) => void;
  'room:error': (payload: { code: string; message: string }) => void;
}

export interface ServerClientEvents {
  'room:join': (payload: { code: string; avatar?: number }, ack: Ack<BackendSnapshot>) => void;
  'room:leave': (payload: { code: string }, ack: Ack<BackendSnapshot | null>) => void;
  'player:rename': (payload: { code: string; nickname: string }, ack: Ack<BackendSnapshot>) => void;
  'room:settings': (payload: { code: string; settings: Partial<RoomSettings> }, ack: Ack<BackendSnapshot>) => void;
  'game:start': (payload: { code: string }, ack: Ack<BackendSnapshot>) => void;
  'answer:submit': (payload: { code: string; answer: { value: string | number; roundIndex: number } }, ack: Ack<{ accepted: true }>) => void;
  'round:advance': (payload: { code: string }, ack: Ack<BackendSnapshot>) => void;
  'game:rematch': (payload: { code: string }, ack: Ack<BackendSnapshot>) => void;
  'room:sync': (payload: { code: string }, ack: Ack<BackendSnapshot>) => void;
}

type Ack<T> = (result: { ok: true; data: T } | { ok: false; error: { code: string; message: string } }) => void;
type ConnectEvents = {
  connect: () => void;
  disconnect: (reason: string) => void;
  connect_error: (error: Error) => void;
};

export interface ArenaSocket {
  connected: boolean;
  active: boolean;
  connect(): this;
  disconnect(): this;
  on<E extends keyof ClientServerEvents>(event: E, listener: ClientServerEvents[E]): this;
  on<E extends keyof ConnectEvents>(event: E, listener: ConnectEvents[E]): this;
  once<E extends keyof ConnectEvents>(event: E, listener: ConnectEvents[E]): this;
  off<E extends keyof ClientServerEvents>(event: E, listener?: ClientServerEvents[E]): this;
  off<E extends keyof ConnectEvents>(event: E, listener?: ConnectEvents[E]): this;
  emit<E extends keyof ServerClientEvents>(event: E, ...args: Parameters<ServerClientEvents[E]>): this;
}

interface SocketIoOptions {
  autoConnect: boolean;
  auth: { token: string };
  transports: Array<'websocket' | 'polling'>;
  tryAllTransports: boolean;
  reconnection: boolean;
  reconnectionAttempts: number;
  reconnectionDelay: number;
  reconnectionDelayMax: number;
  timeout: number;
}

type SocketIoFactory = (url: string, options: SocketIoOptions) => ArenaSocket;
type SocketIoWindow = Window & { io?: SocketIoFactory };

let socketClientPromise: Promise<SocketIoFactory> | null = null;

function loadSocketIoClient(): Promise<SocketIoFactory> {
  const browser = window as SocketIoWindow;
  if (browser.io) return Promise.resolve(browser.io);
  if (socketClientPromise) return socketClientPromise;

  const pending: Promise<SocketIoFactory> = new Promise<SocketIoFactory>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL('/socket.io/socket.io.js', API_URL).toString();
    script.async = true;
    script.dataset.officeArenaSocketClient = 'true';
    script.onload = () => {
      if (browser.io) resolve(browser.io);
      else reject(new ArenaApiError('SOCKET_CLIENT_MISSING', 'The arena server did not provide its Socket.IO client.'));
    };
    script.onerror = () => reject(new ArenaApiError('SOCKET_CLIENT_UNAVAILABLE', 'Could not load the live game client from the arena server.'));
    document.head.appendChild(script);
  }).catch((error: unknown) => {
    socketClientPromise = null;
    throw error;
  });
  socketClientPromise = pending;
  return pending;
}

let socket: ArenaSocket | null = null;
let activeToken = '';

export async function getArenaSocket(session: SavedSession): Promise<ArenaSocket> {
  if (socket && activeToken === session.token) return socket;
  const io = await loadSocketIoClient();
  if (!socket || activeToken !== session.token) {
    socket?.disconnect();
    activeToken = session.token;
    socket = io(API_URL, {
      autoConnect: false,
      auth: { token: session.token },
      transports: ['websocket', 'polling'],
      tryAllTransports: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 500,
      reconnectionDelayMax: 5000,
      timeout: 10_000,
    });
  }
  return socket;
}

export async function sendArenaCommand<T>(event: keyof ServerClientEvents, payload: unknown): Promise<T> {
  const session = readSession();
  if (!session) throw new ArenaApiError('SESSION_REQUIRED', 'Your player session expired. Rejoin the room to continue.');
  const target = await getArenaSocket(session);
  if (!target.connected) {
    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => finish(new ArenaApiError('SOCKET_TIMEOUT', 'Could not reconnect to the arena.')), 10_000);
      const connected = () => finish();
      const failed = () => finish(new ArenaApiError('SOCKET_OFFLINE', 'Could not reconnect to the arena.'));
      const finish = (error?: Error) => {
        window.clearTimeout(timeout);
        target.off('connect', connected);
        target.off('connect_error', failed);
        if (error) reject(error); else resolve();
      };
      target.once('connect', connected);
      target.once('connect_error', failed);
      if (!target.active) target.connect();
    });
  }
  return emitArena<T>(target, event, payload);
}

export function emitArena<T>(
  target: ArenaSocket,
  event: keyof ServerClientEvents,
  payload: unknown,
  timeoutMs = 10_000,
): Promise<T> {
  return new Promise((resolve, reject) => {
    if (!target.connected) {
      reject(new ArenaApiError('SOCKET_DISCONNECTED', 'Connection lost. Reconnecting to the arena…'));
      return;
    }
    const timer = window.setTimeout(() => reject(new ArenaApiError('SOCKET_TIMEOUT', 'The arena took too long to respond. Try again.')), timeoutMs);
    const callback = (result: { ok: boolean; data?: T; error?: { code: string; message: string } }) => {
      window.clearTimeout(timer);
      if (result.ok) resolve(result.data as T);
      else reject(new ArenaApiError(result.error?.code ?? 'REQUEST_FAILED', result.error?.message ?? 'That action could not be completed.'));
    };
    (target.emit as (eventName: keyof ServerClientEvents, payloadValue: unknown, ack: typeof callback) => void)(event, payload, callback);
  });
}

export function toFrontendRoom(snapshot: BackendSnapshot): Room {
  const players: Player[] = snapshot.players.map((player) => ({
    id: player.id,
    name: player.name,
    avatar: player.avatar,
    color: player.color,
    isHost: player.isHost,
    connected: player.connected,
    joinedAt: player.joinedAt,
    score: player.score,
    wins: player.wins,
    correctCount: player.correctCount,
    totalResponseMs: player.totalResponseMs,
  }));
  const round = snapshot.round;
  const answers = round
    ? Object.fromEntries(round.answeredPlayerIds.map((id) => [id, {
        // A sentinel means "locked" without exposing the submitted value.
        value: round.challenge.type === 'quiz' ? -1 : '',
        submittedAt: 0,
      }]))
    : {};
  return {
    code: snapshot.code,
    hostId: snapshot.hostId,
    settings: snapshot.settings,
    players,
    status: snapshot.status,
    createdAt: snapshot.createdAt,
    updatedAt: snapshot.updatedAt,
    revision: snapshot.revision,
    currentRound: snapshot.currentRound,
    gameState: round
      ? {
          roundIndex: round.roundIndex,
          challengeId: round.challenge.id,
          startedAt: round.startedAt,
          endsAt: round.deadlineAt,
          answers,
          publicChallenge: round.challenge,
          serverOffsetMs: snapshot.updatedAt - Date.now(),
        }
      : null,
    history: snapshot.history.map((item) => ({ ...item, publicChallenge: item.challenge })),
    finishedAt: snapshot.finishedAt,
  };
}

async function readPayload<T>(response: Response): Promise<T> {
  let payload: { data?: T; error?: { code?: string; message?: string } };
  try {
    payload = await response.json();
  } catch {
    throw new ArenaApiError('BAD_RESPONSE', 'The arena sent an unreadable response.', response.status);
  }
  if (!response.ok || !payload.data) {
    throw new ArenaApiError(
      payload.error?.code ?? 'REQUEST_FAILED',
      payload.error?.message ?? 'Could not reach the arena. Check your connection and try again.',
      response.status,
    );
  }
  return payload.data;
}

function authHeaders(token: string) {
  return { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
}

function readSession(): SavedSession | null {
  const raw = sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as SavedSession; } catch { return null; }
}

function randomGuestKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function tokenIsFresh(token: string) {
  try {
    const encoded = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = encoded.padEnd(Math.ceil(encoded.length / 4) * 4, '=');
    const payload = JSON.parse(window.atob(padded)) as { exp?: number };
    return typeof payload.exp === 'number' && payload.exp * 1000 > Date.now() + 60_000;
  } catch {
    return false;
  }
}
