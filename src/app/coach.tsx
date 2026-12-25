import { router, useFocusEffect } from 'expo-router';
import { ArrowUp, CheckCircle2, ChevronLeft, KeyRound, Sparkles, Trash2 } from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type ScrollViewInstance,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { MAX_CONTENT_WIDTH, radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { CoachError, runCoachTurn } from '@/lib/ai/coach';
import { getApiKey } from '@/lib/ai/keyStore';
import { confirm } from '@/lib/confirm';
import { haptics } from '@/lib/haptics';
import type { CoachMessage } from '@/lib/types';
import { useFitnessStore } from '@/store/useFitnessStore';

const SUGGESTIONS = [
  'What should I eat for dinner to hit my protein?',
  'Log 2 rotis, 1 katori dal and curd for lunch',
  'I only have dumbbells at home this week',
  'Move hip thrusts to the end of Lower A',
  'I can only train 3 days a week now',
  'Why is my weight up this week?',
];

export default function CoachScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const name = useFitnessStore((s) => s.profile?.name);
  const messages = useFitnessStore((s) => s.coachMessages);
  const memory = useFitnessStore((s) => s.coachMemory);
  const aiBaseUrl = useFitnessStore((s) => s.settings.aiBaseUrl);
  const addMessage = useFitnessStore((s) => s.addCoachMessage);
  const clearChat = useFitnessStore((s) => s.clearCoachChat);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [hasKey, setHasKey] = useState<boolean | null>(null);
  const scrollRef = useRef<ScrollViewInstance>(null);

  useFocusEffect(
    useCallback(() => {
      const usingProxy = !aiBaseUrl.includes('api.openai.com');
      getApiKey().then((k) => setHasKey(Boolean(k) || usingProxy));
    }, [aiBaseUrl]),
  );

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    const history = useFitnessStore.getState().coachMessages;
    haptics.light();
    setInput('');
    addMessage({ role: 'user', text });
    setBusy(true);
    try {
      const reply = await runCoachTurn(history, text);
      addMessage({ role: 'assistant', text: reply.text, actions: reply.actions });
      if (reply.actions.length) haptics.success();
    } catch (e) {
      const message = e instanceof CoachError ? e.message : 'Something went wrong. Please try again.';
      if (e instanceof CoachError && e.kind === 'no_key') setHasKey(false);
      addMessage({ role: 'assistant', text: message, error: true });
    } finally {
      setBusy(false);
    }
  };

  const clear = async () => {
    const ok = await confirm({
      title: 'Clear the chat?',
      message: 'Aura keeps the preferences she remembered. Only the conversation is cleared.',
      confirmText: 'Clear',
      destructive: true,
    });
    if (ok) clearChat();
  };

  const header = (
    <View style={[styles.header, { borderBottomColor: colors.border }]}>
      <IconButton icon={ChevronLeft} accessibilityLabel="Back" onPress={() => router.back()} />
      <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
        <Sparkles size={18} color="#FFFFFF" strokeWidth={2.4} />
      </View>
      <View style={styles.flex}>
        <AppText variant="heading">Aura</AppText>
        <AppText variant="caption" color="textMuted">
          {busy ? 'Thinking…' : 'Your science-based coach'}
        </AppText>
      </View>
      {messages.length > 0 ? <IconButton icon={Trash2} accessibilityLabel="Clear chat" onPress={clear} /> : null}
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {header}
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.list}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}>
          {hasKey === false ? (
            <Card variant="primary" style={styles.gap}>
              <View style={styles.row}>
                <KeyRound size={18} color={colors.primary} strokeWidth={2.4} />
                <AppText variant="bodyStrong" color="primary">
                  Connect the AI brain
                </AppText>
              </View>
              <AppText variant="body" color="textMuted">
                Aura needs an OpenAI API key to chat. It&apos;s stored encrypted on this phone only.
              </AppText>
              <Button label="Add key in Settings" size="sm" onPress={() => router.push('/settings')} style={styles.self} />
            </Card>
          ) : null}

          {messages.length === 0 ? (
            <Animated.View entering={FadeInDown.duration(400)} style={styles.gap}>
              <Card variant="ink" style={styles.gap}>
                <AppText variant="title" color={colors.onInk}>
                  Hi{name ? ` ${name}` : ''}! 👋
                </AppText>
                <AppText variant="body" color={colors.onInk} style={styles.dim}>
                  I know your plan, your targets and what you&apos;ve eaten today. Ask me anything, or tell me what to
                  change: I can log meals, swap and reorder exercises, switch programs and remember what you like.
                </AppText>
              </Card>
              {memory.length > 0 ? (
                <AppText variant="caption" color="textMuted">
                  I remember: {memory.join(' · ')}
                </AppText>
              ) : null}
              <AppText variant="overline" color="textMuted">
                Try asking
              </AppText>
              <View style={styles.chips}>
                {SUGGESTIONS.map((s) => (
                  <PressableScale
                    key={s}
                    onPress={() => send(s)}
                    disabled={busy || hasKey === false}
                    style={[styles.chip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <AppText variant="label">{s}</AppText>
                  </PressableScale>
                ))}
              </View>
            </Animated.View>
          ) : (
            messages.map((m) => <Bubble key={m.id} message={m} />)
          )}

          {busy ? (
            <Animated.View entering={FadeIn} style={[styles.bubble, styles.left, { backgroundColor: colors.surface }]}>
              <ActivityIndicator color={colors.primary} />
            </Animated.View>
          ) : null}
        </ScrollView>

        <View
          style={[
            styles.composerWrap,
            { borderTopColor: colors.border, backgroundColor: colors.background, paddingBottom: insets.bottom + spacing.sm },
          ]}>
          <View style={[styles.composer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Message Aura…"
              placeholderTextColor={colors.textFaint}
              multiline
              maxLength={1000}
              style={[styles.input, { color: colors.text }]}
              accessibilityLabel="Message"
            />
            <PressableScale
              onPress={() => send(input)}
              disabled={busy || !input.trim()}
              accessibilityLabel="Send"
              style={[styles.send, { backgroundColor: colors.primary }]}>
              <ArrowUp size={18} color="#FFFFFF" strokeWidth={2.8} />
            </PressableScale>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function Bubble({ message }: { message: CoachMessage }) {
  const { colors } = useTheme();
  const mine = message.role === 'user';
  return (
    <Animated.View entering={FadeInDown.duration(250)} style={[styles.bubbleWrap, mine ? styles.right : styles.left]}>
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: mine ? colors.primary : message.error ? colors.dangerSoft : colors.surface,
          },
        ]}>
        <RichText text={message.text} color={mine ? colors.onPrimary : message.error ? colors.danger : colors.text} />
      </View>
      {message.actions?.map((a) => (
        <View key={a} style={[styles.action, { backgroundColor: colors.successSoft }]}>
          <CheckCircle2 size={13} color={colors.success} strokeWidth={2.6} />
          <AppText variant="caption" color="success" weight="700" style={styles.flexShrink}>
            {a}
          </AppText>
        </View>
      ))}
    </Animated.View>
  );
}

/** Minimal markdown: bullet lines and **bold** spans. */
function RichText({ text, color }: { text: string; color: string }) {
  return (
    <View style={styles.rich}>
      {text.split('\n').map((line, i) => {
        const bullet = /^\s*[-*•]\s+/.test(line);
        const numbered = line.match(/^\s*(\d+)[.)]\s+/);
        const body = line.replace(/^\s*([-*•]|\d+[.)])\s+/, '').replace(/^#+\s*/, '');
        if (!body.trim()) return <View key={i} style={styles.spacer} />;
        const parts = body.split(/(\*\*[^*]+\*\*)/g);
        const content = parts.map((p, j) =>
          p.startsWith('**') && p.endsWith('**') ? (
            <AppText key={j} variant="bodyStrong" color={color}>
              {p.slice(2, -2)}
            </AppText>
          ) : (
            p
          ),
        );
        return (
          <View key={i} style={bullet || numbered ? styles.bulletRow : undefined}>
            {bullet || numbered ? (
              <AppText variant="body" color={color}>
                {numbered ? `${numbered[1]}.` : '•'}
              </AppText>
            ) : null}
            <AppText variant="body" color={color} style={styles.flexShrink}>
              {content}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  flexShrink: { flexShrink: 1 },
  self: { alignSelf: 'flex-start' },
  gap: { gap: spacing.md },
  dim: { opacity: 0.8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
  },
  chips: { gap: spacing.sm },
  chip: { borderWidth: 1, borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm + 2 },
  bubbleWrap: { maxWidth: '88%', gap: 4 },
  left: { alignSelf: 'flex-start' },
  right: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  bubble: { borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm + 2, borderCurve: 'continuous' },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  rich: { gap: 2 },
  spacer: { height: 6 },
  bulletRow: { flexDirection: 'row', gap: 6 },
  composerWrap: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderWidth: 1,
    borderRadius: radius.xl,
    paddingLeft: spacing.md,
    padding: 5,
    gap: spacing.sm,
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
  },
  input: { flex: 1, fontSize: 16, maxHeight: 120, paddingVertical: 8 },
  send: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
