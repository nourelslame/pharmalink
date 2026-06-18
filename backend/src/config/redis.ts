import { logger } from '../utils/logger';

// In-memory mock for Redis to allow local development without installing Redis
class MockRedis {
  private store = new Map<string, any>();

  async get(key: string) {
    return this.store.get(key) || null;
  }
  async set(key: string, value: any) {
    this.store.set(key, value);
    return 'OK';
  }
  async del(key: string) {
    this.store.delete(key);
    return 1;
  }
  async setex(key: string, seconds: number, value: any) {
    this.store.set(key, value);
    // Auto-delete after expiry
    setTimeout(() => this.store.delete(key), seconds * 1000);
    return 'OK';
  }
  
  on(event: string, cb: any) {}
  async connect() { return true; }
}

export const redis = new MockRedis() as any;

export const connectRedis = async () => {
  logger.info('Mock Redis Connected (In-Memory Fallback)');
};
