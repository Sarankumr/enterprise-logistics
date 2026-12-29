import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../providers/AppContext';
import { api } from '../services/api';
import { APP_VARIANT } from '../config/appVariant';
import { trackEvent } from '../services/analytics';
import { AppHeader, Input } from '../components/ui';
import { PulseDots } from '../components/Animations';

interface Msg {
  id: string;
  role: 'user' | 'bot';
  text: string;
  suggestions?: string[];
}

export const AiBotScreen: React.FC = () => {
  const { colors, countryCode, stateCode, t } = useApp();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: 'welcome',
      role: 'bot',
      text: `Hi! I'm your ${APP_VARIANT.appName} AI Assistant. Ask me to track an order, explain GST/tax for ${stateCode}, ${countryCode}, suggest packaging, or help with KYC.`,
      suggestions: ['Track ORD-2026-1001', `GST rates in ${stateCode}`, 'Packaging options', 'KYC help'],
    },
  ]);

  const send = async (textOverride?: string) => {
    const query = (textOverride ?? input).trim();
    if (!query) return;
    setInput('');
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: query }]);
    setLoading(true);
    trackEvent('ai_bot_query', { query });
    try {
      const res = await api.post('/mobile/ai/chat', {
        message: query,
        app: APP_VARIANT.appType,
        countryCode,
        stateCode,
      });
      const d = res.data.data;
      setMessages((prev) => [
        ...prev,
        { id: `b-${Date.now()}`, role: 'bot', text: d.reply, suggestions: d.suggestions },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `b-${Date.now()}`, role: 'bot', text: 'Unable to reach AI assistant right now. Check backend connection.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title={t('nav_ai')} subtitle="Backend-powered logistics assistant" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 14, gap: 10 }}>
          {messages.map((m) => (
            <View key={m.id} style={{ alignItems: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <View
                style={[
                  styles.bubble,
                  {
                    backgroundColor: m.role === 'user' ? colors.primary : colors.surface,
                    borderColor: colors.border,
                    borderWidth: m.role === 'bot' ? 1 : 0,
                  },
                ]}
              >
                <Text style={{ color: m.role === 'user' ? '#FFF' : colors.text, fontSize: 13.5, lineHeight: 20 }}>
                  {m.text}
                </Text>
              </View>
              {m.suggestions ? (
                <View style={styles.suggWrap}>
                  {m.suggestions.map((s) => (
                    <TouchableOpacity
                      key={s}
                      onPress={() => send(s)}
                      style={[styles.suggChip, { backgroundColor: `${colors.accent}28`, borderColor: colors.accent }]}
                    >
                      <Text style={{ color: colors.text, fontSize: 11.5, fontWeight: '700' }}>{s}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : null}
            </View>
          ))}
          {loading ? (
            <View style={[styles.bubble, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, alignSelf: 'flex-start' }]}>
              <PulseDots />
            </View>
          ) : null}
        </ScrollView>

        <View style={[styles.inputBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          <Input
            placeholder="Ask about orders, GST, packaging..."
            value={input}
            onChangeText={setInput}
            containerStyle={{ flex: 1, marginBottom: 0 }}
            onSubmitEditing={() => send()}
          />
          <TouchableOpacity onPress={() => send()} style={[styles.sendBtn, { backgroundColor: colors.primary }]}>
            <Ionicons name="send" size={18} color="#FFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  bubble: { maxWidth: '86%', borderRadius: 16, padding: 12 },
  suggWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  suggChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1 },
  inputBar: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderTopWidth: 1 },
  sendBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
});
