import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
// Asegúrate de tener instalado: npx expo install react-native-markdown-display
import Markdown from 'react-native-markdown-display';
import { Message } from '../../domain/entitites/Message';

interface Props { 
  message: Message; 
}

export const MessageBubble: React.FC<Props> = ({ message }) => {
  const isUser = message.role === 'user';
  
  return (
    <View style={[styles.container, isUser ? styles.userContainer : styles.aiContainer]}>
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}>
        
        {/* Usamos un objeto literal para los estilos de Markdown */}
        <Markdown style={isUser ? userMarkdownStyles : aiMarkdownStyles}>
          {message.content}
        </Markdown>

      </View>
      <Text style={styles.timestamp}>
        {message.timestamp.toLocaleTimeString('es-EC', {
          hour: '2-digit', minute: '2-digit',
        })}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginVertical: 4, marginHorizontal: 12, maxWidth: '80%' },
  userContainer: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  aiContainer:   { alignSelf: 'flex-start', alignItems: 'flex-start' },
  bubble:        { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  userBubble:    { backgroundColor: '#2563EB', borderBottomRightRadius: 4 },
  aiBubble:      { backgroundColor: '#F1F5F9', borderBottomLeftRadius: 4 },
  timestamp:     { fontSize: 10, color: '#94A3B8', marginTop: 2, marginHorizontal: 4 },
});

// Los estilos de Markdown deben definirse como objetos simples, 
// no con StyleSheet.create para evitar errores de renderizado en esta librería.
const baseMarkdown = {
  fontSize: 15,
  lineHeight: 21,
};

const userMarkdownStyles = {
  body: { ...baseMarkdown, color: '#FFFFFF' },
  paragraph: { color: '#FFFFFF', margin: 0 },
  strong: { color: '#FFFFFF', fontWeight: 'bold' },
};

const aiMarkdownStyles = {
  body: { ...baseMarkdown, color: '#1E293B' },
  paragraph: { color: '#1E293B', margin: 0 },
  strong: { color: '#1E293B', fontWeight: 'bold' },
};