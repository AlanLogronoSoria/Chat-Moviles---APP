import React, { useEffect, useRef, useState } from 'react'; // CORRECCIÓN: Se importó useEffect
import {
    ActivityIndicator,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MessageBubble } from '../components/MessageBubble';
import { useChat } from '../hooks/useChat';

import * as Speech from 'expo-speech';
// CORRECCIÓN: Se eliminó el "import " vacío que generaba error de sintaxis
import Voice, { SpeechResultsEvent } from '@react-native-voice/voice';

export const ChatScreen: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);
  const { messages, isLoading, error, sendMessage, clearChat } = useChat();

  const [isListening, setIsListening] = useState(false);

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;
    const text = inputText;
    setInputText('');
    await sendMessage(text);
    flatListRef.current?.scrollToEnd({ animated: true });
  };

  // CAMBIO: Función para leer el mensaje con Text-to-Speech
  // Nota: Esta función está lista para usarse. Podrías pasarla como prop a MessageBubble 
  // para que al tocar un mensaje, la IA lo lea en voz alta.
  const leerMensaje = (texto: string) => {
    Speech.speak(texto, {
      language: 'es-EC', // Acento local
      rate: 1.0,
    });
  };

  // CORRECCIÓN: Se completó y cerró correctamente el useEffect
  useEffect(() => {
    // Configurar listeners de voz para reaccionar a los eventos del micrófono
    Voice.onSpeechStart = () => setIsListening(true);
    Voice.onSpeechEnd = () => setIsListening(false);
    
    // Este evento se dispara cuando la API de voz devuelve texto reconocido
    Voice.onSpeechResults = (e: SpeechResultsEvent) => {
      if (e.value && e.value.length > 0) {
        setInputText(e.value[0]); // Captura el texto dictado y lo pone en el input
      }
    };

    // LIMPIEZA: Es obligatorio destruir los listeners al desmontar el componente 
    // para evitar fugas de memoria y crashes en la aplicación.
    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  // CAMBIO: Función para arrancar o detener el reconocimiento de voz
  // Interactúa con el estado isListening para saber si debe encender o apagar el micro
  const iniciarDictado = async () => {
    try {
      if (isListening) {
        await Voice.stop(); // Si ya escucha, lo detenemos
      } else {
        await Voice.start('es-EC'); // Inicia escucha con modelo de español (Ecuador)
      }
    } catch (e) {
      console.error("Error al usar Voice: ", e);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chat con Gemini</Text>
        <TouchableOpacity onPress={clearChat} style={styles.clearBtn}>
          <Text style={styles.clearText}>Limpiar</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <MessageBubble message={item} />}
          contentContainerStyle={styles.messagesList}
        />
        
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size='small' color='#2563EB' />
            <Text style={styles.loadingText}>Gemini está escribiendo...</Text>
          </View>
        )}
        
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}
        
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder={isListening ? 'Escuchando...' : 'Escribe un mensaje...'}
            multiline
            onSubmitEditing={handleSend}
          />
          
          {/* CAMBIO: Se añadió un botón para el micrófono interactivo */}
          <TouchableOpacity 
            style={[styles.micButton, isListening && styles.micButtonListening]} 
            onPress={iniciarDictado}
          >
            <Text style={styles.micIcon}>{isListening ? '🛑' : '🎤'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.sendButton,
              (!inputText.trim() || isLoading) && styles.sendButtonDisabled]}
            onPress={handleSend}
            disabled={!inputText.trim() || isLoading}
          >
            <Text style={styles.sendIcon}>Enviar</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#111827' },
  clearBtn: { paddingHorizontal: 12, paddingVertical: 6 },
  clearText: { color: '#EF4444', fontSize: 14 },
  messagesList: { padding: 16, paddingBottom: 8 },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  loadingText: { color: '#6B7280', fontSize: 14 },
  errorContainer: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 12,
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
  },
  errorText: { color: '#DC2626', fontSize: 14 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    gap: 8, // Este gap separará el TextInput, el botón del Micro y el de Enviar
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 16,
    backgroundColor: '#F9FAFB',
  },
  // CAMBIO: Estilos para el nuevo botón del micrófono
  micButton: {
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  micButtonListening: {
    backgroundColor: '#FEE2E2', // Se pone rojo cuando está grabando
    borderColor: '#EF4444',
  },
  micIcon: {
    fontSize: 18,
  },
  sendButton: {
    backgroundColor: '#2563EB',
    borderRadius: 20,
    paddingHorizontal: 16,
    height: 40, // Alineado con el micro
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: { backgroundColor: '#93C5FD' },
  sendIcon: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
});