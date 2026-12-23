import { Tabs } from 'expo-router';
import { Building, House, ListChecks, Sparkles, Wallet } from 'lucide-react-native';

import { fonts } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

/** Bottom tabs from design section 3: Home, Property, AI, Tasks, Expenses. */
export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 12 },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Home', tabBarIcon: ({ color, size }) => <House color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="property"
        options={{ title: 'Property', tabBarIcon: ({ color, size }) => <Building color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="ai"
        options={{ title: 'AI', tabBarIcon: ({ color, size }) => <Sparkles color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="tasks"
        options={{ title: 'Tasks', tabBarIcon: ({ color, size }) => <ListChecks color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="expenses"
        options={{ title: 'Expenses', tabBarIcon: ({ color, size }) => <Wallet color={color} size={size} /> }}
      />
    </Tabs>
  );
}
