import { PlaceholderTab } from '@/components/placeholder-tab';
import { PrimaryButton } from '@/components/primary-button';
import { useSessionStore } from '@/store/session-store';

export default function HomeScreen() {
  const signOut = useSessionStore((state) => state.signOut);
  return (
    <PlaceholderTab
      title="Home"
      description="Your maintenance score, upcoming tasks, warranties and expense summary will appear here.">
      {/* Sign-out moves to Settings in Step 8. */}
      <PrimaryButton label="Sign out" variant="secondary" onPress={() => void signOut()} />
    </PlaceholderTab>
  );
}
