import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from './http';
import { signGuestToken } from './auth';
import { MemoryPersistence } from './persistence';
import { RoomService } from './room-service';

test('health endpoint is public and player routes require an authenticated session', async () => {
  const persistence = new MemoryPersistence();
  const app = createApp(new RoomService(persistence), persistence);
  const health = await request(app).get('/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.ok, true);
  const room = await request(app).get('/api/rooms/123456');
  assert.equal(room.status, 401);
});

test('REST room creation validates input and returns the public room snapshot', async () => {
  const persistence = new MemoryPersistence();
  const rooms = new RoomService(persistence);
  const app = createApp(rooms, persistence);
  const guest = await persistence.createGuest('api-test-guest-key-000001', 'Host');
  const token = signGuestToken(guest);
  const invalid = await request(app)
    .post('/api/rooms')
    .set('Authorization', `Bearer ${token}`)
    .send({ nickname: 'x', settings: {} });
  assert.equal(invalid.status, 400);

  const response = await request(app)
    .post('/api/rooms')
    .set('Authorization', `Bearer ${token}`)
    .send({ nickname: 'Host', avatar: 0, settings: { gameId: 'speed-quiz', maxPlayers: 6, rounds: 3, roundDuration: 15 } });
  assert.equal(response.status, 201);
  assert.match(response.body.data.code, /^\d{6}$/);
  assert.equal(response.body.data.players.length, 1);
  assert.equal(response.body.data.round, null);
});
