import { createServer } from 'node:http';
import { PrismaClient } from '@prisma/client';
import { config } from './config';
import { createApp } from './http';
import { log } from './logger';
import { MemoryPersistence, PrismaPersistence, type Persistence } from './persistence';
import { RoomService } from './room-service';
import { createSocketServer } from './socket';

export async function createRuntime() {
  let prisma: PrismaClient | null = null;
  let persistence: Persistence;
  if (config.hasDatabase) {
    prisma = new PrismaClient({ log: ['error', 'warn'] });
    await prisma.$connect();
    persistence = new PrismaPersistence(prisma);
  } else {
    if (config.isProduction) throw new Error('DATABASE_URL is required in production.');
    log('warn', 'database.memory_mode', { note: 'Room snapshots and history will not survive restart.' });
    persistence = new MemoryPersistence();
  }

  const rooms = new RoomService(persistence);
  const app = createApp(rooms, persistence);
  const httpServer = createServer(app);
  const io = createSocketServer(httpServer, rooms);
  return { app, httpServer, io, persistence, rooms, prisma };
}

async function main() {
  const runtime = await createRuntime();
  runtime.httpServer.listen(config.port, () => log('info', 'server.started', {
    port: config.port,
    database: config.hasDatabase ? 'postgresql' : 'memory',
    origins: config.webOrigins,
  }));

  let closing = false;
  const shutdown = async (signal: string) => {
    if (closing) return;
    closing = true;
    log('info', 'server.shutdown', { signal });
    await new Promise<void>((resolve) => runtime.io.close(() => resolve()));
    await runtime.persistence.close();
    process.exit(0);
  };
  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

if (require.main === module) {
  main().catch((error) => {
    log('error', 'server.startup_failed', { message: error instanceof Error ? error.message : 'unknown' });
    process.exit(1);
  });
}
