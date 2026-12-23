import { Stack } from 'expo-router';

/**
 * Signed-in area. Feature routes outside the tabs (settings, notifications, property hub screens) are added here
 * in Step 8. Deep links into this group only open when the session guard in the root layout passes.
 */
export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
