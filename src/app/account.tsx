import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import { ChevronLeft, Cloud, CloudDownload, CloudUpload, Globe, LogOut, Trash2, UserCheck } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/IconButton';
import { Screen } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { TextField } from '@/components/ui/TextField';
import { toast } from '@/components/ui/Toast';
import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { deleteAccount, signInWithApple, signInWithGoogle } from '@/lib/auth';
import { confirm } from '@/lib/confirm';
import { haptics } from '@/lib/haptics';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { pullSnapshot, pushSnapshot } from '@/lib/sync';

export default function AccountScreen() {
  const { colors, dark } = useTheme();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUserEmail(data.user?.email ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const handleOAuth = async (provider: 'apple' | 'google') => {
    setBusy(true);
    try {
      const res = provider === 'apple' ? await signInWithApple() : await signInWithGoogle();
      if (res.ok) haptics.success();
      toast(res.message);
    } finally {
      setBusy(false);
    }
  };

  const submitAuth = async () => {
    if (!supabase || !email.trim() || password.length < 6) {
      toast('Enter a valid email and a password of at least 6 characters');
      return;
    }
    setBusy(true);
    try {
      const fn =
        mode === 'signup'
          ? supabase.auth.signUp({ email: email.trim(), password })
          : supabase.auth.signInWithPassword({ email: email.trim(), password });
      const { error } = await fn;
      if (error) {
        toast(error.message);
        return;
      }
      haptics.success();
      setPassword('');
      toast(mode === 'signup' ? 'Account created — check your email if confirmation is enabled' : 'Signed in');
    } finally {
      setBusy(false);
    }
  };

  const runSync = async (direction: 'push' | 'pull') => {
    setBusy(true);
    try {
      const res = direction === 'push' ? await pushSnapshot() : await pullSnapshot();
      if (res.ok) haptics.success();
      toast(res.message);
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    toast('Signed out');
  };

  const removeAccount = async () => {
    const ok = await confirm({
      title: 'Delete your account?',
      message: 'This permanently deletes your cloud account and cloud backup. Local data on this phone stays until you reset it.',
      confirmText: 'Delete account',
      destructive: true,
    });
    if (!ok) return;
    setBusy(true);
    try {
      const res = await deleteAccount();
      toast(res.message);
    } finally {
      setBusy(false);
    }
  };

  const header = (
    <View style={styles.header}>
      <IconButton icon={ChevronLeft} accessibilityLabel="Back" onPress={() => router.back()} />
      <AppText variant="heading">Account & Cloud Sync</AppText>
    </View>
  );

  return (
    <Screen header={header}>
      {!isSupabaseConfigured ? (
        <Card variant="tinted" style={styles.gap}>
          <View style={styles.row}>
            <Cloud size={20} color={colors.primary} strokeWidth={2.2} />
            <AppText variant="bodyStrong">Cloud sync not configured</AppText>
          </View>
          <AppText variant="body" color="textMuted">
            Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to your .env.local file and run
            backend/supabase/schema.sql in Supabase to enable accounts and cloud backup.
          </AppText>
        </Card>
      ) : userEmail ? (
        <>
          <Card style={styles.gap}>
            <View style={styles.row}>
              <View style={[styles.avatar, { backgroundColor: colors.successSoft }]}>
                <UserCheck size={20} color={colors.success} strokeWidth={2.2} />
              </View>
              <View style={styles.flex}>
                <AppText variant="bodyStrong">{userEmail}</AppText>
                <AppText variant="caption" color="textMuted">
                  Signed in · your workouts, meals and weigh-ins can be backed up privately.
                </AppText>
              </View>
            </View>
            <Button label="Back up to cloud now" icon={CloudUpload} onPress={() => runSync('push')} disabled={busy} />
            <Button
              label="Restore from cloud"
              icon={CloudDownload}
              variant="secondary"
              onPress={() => runSync('pull')}
              disabled={busy}
            />
          </Card>
          <Button label="Sign out" icon={LogOut} variant="ghost" onPress={signOut} disabled={busy} />
          <Button label="Delete account" icon={Trash2} variant="danger" onPress={removeAccount} disabled={busy} />
        </>
      ) : (
        <>
          <Card style={styles.gap}>
            {Platform.OS === 'ios' ? (
              <AppleAuthentication.AppleAuthenticationButton
                buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                buttonStyle={
                  dark
                    ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
                    : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
                }
                cornerRadius={radius.pill}
                style={styles.appleBtn}
                onPress={() => handleOAuth('apple')}
              />
            ) : null}
            <Button
              label="Continue with Google"
              icon={Globe}
              variant="secondary"
              onPress={() => handleOAuth('google')}
              disabled={busy}
            />
          </Card>

          <Card style={styles.gap}>
            <AppText variant="overline" color="textMuted">
              Or use email
            </AppText>
            <SegmentedControl<'signin' | 'signup'>
              value={mode}
              onChange={setMode}
              options={[
                { value: 'signin', label: 'Sign in' },
                { value: 'signup', label: 'Create account' },
              ]}
            />
            <TextField
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
            />
            <TextField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="At least 6 characters"
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry
            />
            <Button
              label={mode === 'signup' ? 'Create account' : 'Sign in'}
              onPress={submitAuth}
              disabled={busy || !email.trim() || password.length < 6}
            />
            <AppText variant="caption" color="textMuted">
              Optional: JaanAura works 100% offline without an account. Sign in only if you want cloud backup across
              devices.
            </AppText>
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  avatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  appleBtn: { width: '100%', height: 48 },
});
