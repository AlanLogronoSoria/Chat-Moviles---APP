import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ChatScreen } from '../features/chat/presentation/screens/ChatScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <ChatScreen />
    </SafeAreaProvider>
  );
}
