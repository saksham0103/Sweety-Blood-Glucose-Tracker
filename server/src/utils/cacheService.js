const Redis = require('ioredis');

let redis = null;

function getRedis() {
  if (!process.env.REDIS_URL) {
    return null;
  }

  if (!redis) {
    redis = new Redis(process.env.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy(times) {
        return Math.min(times * 200, 2000);
      },
    });

    redis.on('error', (error) => {
      console.error('Redis error:', error.message);
    });
  }

  return redis;
}

async function get(key) {
  const client = getRedis();
  if (!client) return null;

  try {
    const value = await client.get(key);
    return value === null ? null : JSON.parse(value);
  } catch (error) {
    console.error('Redis GET failed:', error.message);
    return null;
  }
}

async function set(key, value, ttlSeconds = 300) {
  const client = getRedis();
  if (!client) return false;

  try {
    await client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    return true;
  } catch (error) {
    console.error('Redis SET failed:', error.message);
    return false;
  }
}

async function remove(key) {
  const client = getRedis();
  if (!client) return false;

  try {
    await client.del(key);
    return true;
  } catch (error) {
    console.error('Redis DEL failed:', error.message);
    return false;
  }
}

async function removeByPattern(pattern) {
  const client = getRedis();
  if (!client) return false;

  try {
    let cursor = '0';

    do {
      const [nextCursor, keys] = await client.scan(
        cursor,
        'MATCH',
        pattern,
        'COUNT',
        100
      );

      cursor = nextCursor;

      if (keys.length > 0) {
        await client.del(...keys);
      }
    } while (cursor !== '0');

    return true;
  } catch (error) {
    console.error('Redis pattern deletion failed:', error.message);
    return false;
  }
}

async function disconnect() {
  if (!redis) return;

  const client = redis;
  redis = null;

  try {
    if (client.status === 'wait') {
      client.disconnect();
    } else if (client.status !== 'end') {
      await client.quit();
    }
  } catch (error) {
    console.error('Redis shutdown failed:', error.message);
    client.disconnect();
  }
}

module.exports = {
  get,
  set,
  remove,
  removeByPattern,
  disconnect,
};