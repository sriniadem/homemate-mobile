// Test configuration: a local API origin and dev sign-in mode. Tests never call a real server.
process.env.EXPO_PUBLIC_API_URL = 'http://api.test.invalid';
process.env.EXPO_PUBLIC_AUTH_MODE = 'dev';

// In-memory keystore; the real expo-secure-store needs a device.
jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 0,
    getItemAsync: jest.fn(async (key: string) => store.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    deleteItemAsync: jest.fn(async (key: string) => {
      store.delete(key);
    }),
    __reset: () => store.clear(),
  };
});
