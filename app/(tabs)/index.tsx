import { Redirect } from "expo-router";

export default function Index() {
  // Stack.Protected in _layout.tsx will redirect away if not authed
  return <Redirect href="/(tabs)/quests" />;
}
