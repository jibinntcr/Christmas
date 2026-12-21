import mongoose from 'mongoose';

interface MongoCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  memoryServer?: unknown;
  uri?: string;
}

declare global {
  // eslint-disable-next-line no-var
  var __christmasMongoCache: MongoCache | undefined;
}

const cached: MongoCache = global.__christmasMongoCache ?? {
  conn: null,
  promise: null
};

if (!global.__christmasMongoCache) {
  global.__christmasMongoCache = cached;
}

async function resolveUri(): Promise<string> {
  const envUri = process.env.MONGODB_URI?.trim();
  if (envUri) return envUri;

  if (
    process.env.NODE_ENV !== 'production' &&
    process.env.USE_IN_MEMORY_DB === 'true'
  ) {
    if (cached.uri) return cached.uri;
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const server = await MongoMemoryServer.create();
    cached.memoryServer = server;
    cached.uri = server.getUri('christmas_connect');
    return cached.uri;
  }

  throw new Error(
    'MONGODB_URI is not configured. Add MONGODB_URI to your environment variables.'
  );
}

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = (async () => {
      const uri = await resolveUri();
      mongoose.set('strictQuery', true);
      return mongoose.connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10
      });
    })();
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}
