import * as SecureStore from 'expo-secure-store';

/**
 * Session credentials live only in the platform keystore (iOS Keychain / Android Keystore), never in
 * AsyncStorage or logs. The app targets iOS and Android only, so there is no web fallback.
 */
const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

export async function readSecure(key: string): Promise<string | null> {
  return SecureStore.getItemAsync(key, OPTIONS);
}

export async function writeSecure(key: string, value: string): Promise<void> {
  await SecureStore.setItemAsync(key, value, OPTIONS);
}

export async function deleteSecure(key: string): Promise<void> {
  await SecureStore.deleteItemAsync(key, OPTIONS);
}
