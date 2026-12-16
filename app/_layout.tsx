import '../global.css';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import { Inter_400Regular, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { ShipporiMincho_600SemiBold } from '@expo-google-fonts/shippori-mincho';
import { StatusBar } from 'expo-status-bar';
import { CourseProvider } from '../src/context/CourseContext';
import { colors } from '../src/theme/tokens';
import { pt } from '../src/i18n/pt';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    ShipporiMincho_600SemiBold,
    Inter_400Regular,
    Inter_600SemiBold,
  });

  // Wait for the fonts, but never block the app if they fail to load.
  if (!fontsLoaded && !fontError) return null;

  return (
    <CourseProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: 'BJJ_Lang',
            headerShown: false,
            // The hub is on light paper, so its status bar icons must be dark.
            statusBarStyle: 'dark',
          }}
        />
        <Stack.Screen
          name="design"
          options={{
            // Token and component preview at /design; not linked from the learner app.
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="curriculum"
          options={{
            // Editor tool at /curriculum; not linked from the learner app.
            title: 'Curriculum review',
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="select-direction"
          options={{
            title: pt.nav.selectDirection,
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="lesson/[id]"
          options={{
            // The lesson screen has its own header (close button, title, progress) on light paper.
            headerShown: false,
            statusBarStyle: 'dark',
          }}
        />
        <Stack.Screen
          name="review"
          options={{
            // The review screen has its own header (close button, title, progress) on light paper.
            headerShown: false,
            statusBarStyle: 'dark',
          }}
        />
        <Stack.Screen
          name="review/history"
          options={{
            // The history screen has its own header (close button, title, progress) on light paper.
            headerShown: false,
            statusBarStyle: 'dark',
          }}
        />
        <Stack.Screen
          name="play/[exerciseSetId]"
          options={{
            // The games screen has its own header (close button, title, progress) on light paper.
            headerShown: false,
            statusBarStyle: 'dark',
          }}
        />
        <Stack.Screen
          name="adventure/[scenarioId]"
          options={{
            // The adventure screen has its own header (close button, title, progress) on light paper.
            headerShown: false,
            statusBarStyle: 'dark',
          }}
        />
        <Stack.Screen
          name="read/[storyId]"
          options={{
            title: pt.nav.reader,
            // The reader has its own header (close button, title, progress) on light paper.
            headerShown: false,
            statusBarStyle: 'dark',
          }}
        />
      </Stack>
    </CourseProvider>
  );
}
