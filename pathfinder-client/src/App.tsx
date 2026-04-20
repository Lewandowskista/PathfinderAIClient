import "./index.css";
import { AppShell } from "@/components/layout/AppShell";
import { ConnectScreen } from "@/screens/ConnectScreen";
import { LobbyScreen } from "@/screens/LobbyScreen";
import { CharacterBuilderScreen } from "@/screens/CharacterBuilderScreen";
import { GameScreen } from "@/screens/GameScreen";
import { useUiStore } from "@/stores/uiStore";
import { useSettings } from "@/hooks/useSettings";
import { useConnection } from "@/hooks/useConnection";

function Screen() {
  const { activeView } = useUiStore();
  switch (activeView) {
    case "connect": return <ConnectScreen />;
    case "lobby":   return <LobbyScreen />;
    case "chargen": return <CharacterBuilderScreen />;
    case "game":    return <GameScreen />;
    default:        return <ConnectScreen />;
  }
}

function App() {
  // Boot settings and WS listeners
  useSettings();
  useConnection();

  return (
    <AppShell>
      <Screen />
    </AppShell>
  );
}

export default App;
