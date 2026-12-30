import test from 'node:test';
import assert from 'node:assert/strict';
import { MemoryPersistence } from './persistence';
import { RoomService } from './room-service';
import type { GuestIdentity, Settings } from './domain';

const settings: Settings = { gameId: 'speed-quiz', maxPlayers: 3, rounds: 3, roundDuration: 15 };

async function guest(persistence: MemoryPersistence, nickname: string): Promise<GuestIdentity> {
  return persistence.createGuest(`${nickname}_${'x'.repeat(20)}`, nickname);
}

async function waitForRoundStart(startedAt: number) {
  const remaining = startedAt - Date.now();
  if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining + 5));
}

test('rooms are isolated and enforce capacity', async () => {
  const persistence = new MemoryPersistence();
  const service = new RoomService(persistence);
  const [hostA, hostB, player] = await Promise.all([
    guest(persistence, 'Host A'), guest(persistence, 'Host B'), guest(persistence, 'Player'),
  ]);
  const roomA = await service.create(hostA, 0, settings);
  const roomB = await service.create(hostB, 1, settings);
  await service.join(roomA.code, player, 2);
  assert.equal(service.get(roomA.code).players.length, 2);
  assert.equal(service.get(roomB.code).players.length, 1);
  await service.join(roomA.code, await guest(persistence, 'Player C'), 3);
  const playerD = await guest(persistence, 'Player D');
  await assert.rejects(() => service.join(roomA.code, playerD, 4), /full/i);
});

test('a public round does not include answer keys and duplicate submissions are rejected', async () => {
  const persistence = new MemoryPersistence();
  const service = new RoomService(persistence);
  const host = await guest(persistence, 'Host');
  const player = await guest(persistence, 'Rival');
  const room = await service.create(host, 0, settings);
  await service.join(room.code, player, 1);
  const started = await service.start(room.code, host.playerId);
  assert.equal(started.status, 'playing');
  assert.ok(started.round);
  assert.equal('correctIndex' in started.round!.challenge, false);
  await waitForRoundStart(started.round!.startedAt);
  service.submitAnswer(room.code, host.playerId, { value: 0, roundIndex: 0 });
  assert.throws(
    () => service.submitAnswer(room.code, host.playerId, { value: 1, roundIndex: 0 }),
    /already locked/i,
  );
});

test('host controls are enforced and host ownership transfers after disconnect', async () => {
  const persistence = new MemoryPersistence();
  const service = new RoomService(persistence);
  const host = await guest(persistence, 'Host');
  const player = await guest(persistence, 'Player');
  const room = await service.create(host, 0, settings);
  await service.join(room.code, player, 1);
  await assert.rejects(() => service.start(room.code, player.playerId), /host/i);
  await service.disconnected(room.code, host.playerId);
  assert.equal(service.get(room.code).hostId, player.playerId);
});

test('answer submissions race safely and a completed round reveals results once', async () => {
  const persistence = new MemoryPersistence();
  const service = new RoomService(persistence);
  const host = await guest(persistence, 'Host');
  const player = await guest(persistence, 'Player');
  const room = await service.create(host, 0, settings);
  await service.join(room.code, player, 1);
  const started = await service.start(room.code, host.playerId);
  await waitForRoundStart(started.round!.startedAt);
  const results = await Promise.allSettled([
    Promise.resolve().then(() => service.submitAnswer(room.code, player.playerId, { value: 1, roundIndex: 0 })),
    Promise.resolve().then(() => service.submitAnswer(room.code, player.playerId, { value: 2, roundIndex: 0 })),
  ]);
  assert.equal(results.filter((result) => result.status === 'fulfilled').length, 1);
  service.submitAnswer(room.code, host.playerId, { value: 3, roundIndex: 0 });
  await new Promise((resolve) => setTimeout(resolve, 750));
  const finished = service.get(room.code);
  assert.equal(finished.status, 'results');
  assert.equal(finished.history.length, 1);
  assert.ok(finished.history[0].answerLabel.length > 0);
});
