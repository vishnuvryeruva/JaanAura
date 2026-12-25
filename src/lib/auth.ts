import * as AppleAuthentication from 'expo-apple-authentication';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { supabase } from './supabase';

WebBrowser.maybeCompleteAuthSession();

export interface AuthResult {
  ok: boolean;
  message: string;
}

/** Native Sign in with Apple on iOS, exchanged for a Supabase session. */
export async function signInWithApple(): Promise<AuthResult> {
  if (!supabase) return { ok: false, message: 'Cloud sync is not configured.' };
  if (Platform.OS !== 'ios') return { ok: false, message: 'Sign in with Apple is only available on iOS.' };

  try {
    const available = await AppleAuthentication.isAvailableAsync();
    if (!available) return { ok: false, message: 'Sign in with Apple is not available on this device.' };

    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });

    if (!credential.identityToken) {
      return { ok: false, message: 'Apple did not return an identity token.' };
    }

    const { error } = await supabase.auth.signInWithIdToken({
      provider: 'apple',
      token: credential.identityToken,
    });
    if (error) return { ok: false, message: error.message };
    return { ok: true, message: 'Signed in with Apple' };
  } catch (e: unknown) {
    const code = (e as { code?: string })?.code;
    if (code === 'ERR_REQUEST_CANCELED') return { ok: false, message: 'Sign-in cancelled' };
    return { ok: false, message: e instanceof Error ? e.message : 'Apple sign-in failed.' };
  }
}

/** Google OAuth via Supabase + in-app browser session (works on iOS, Android & Expo Go). */
export async function signInWithGoogle(): Promise<AuthResult> {
  if (!supabase) return { ok: false, message: 'Cloud sync is not configured.' };

  try {
    const redirectTo = Linking.createURL('auth/callback');
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, skipBrowserRedirect: true },
    });
    if (error || !data?.url) return { ok: false, message: error?.message ?? 'Could not start Google sign-in.' };

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (result.type !== 'success' || !result.url) {
      return { ok: false, message: 'Sign-in cancelled' };
    }

    const callbackUrl = new URL(result.url);
    const code = callbackUrl.searchParams.get('code');
    if (code) {
      const { error: exchangeErr } = await supabase.auth.exchangeCodeForSession(code);
      if (exchangeErr) return { ok: false, message: exchangeErr.message };
      return { ok: true, message: 'Signed in with Google' };
    }

    const hashParams = new URLSearchParams(callbackUrl.hash.replace(/^#/, ''));
    const access_token = hashParams.get('access_token');
    const refresh_token = hashParams.get('refresh_token');
    if (access_token && refresh_token) {
      const { error: sessionErr } = await supabase.auth.setSession({ access_token, refresh_token });
      if (sessionErr) return { ok: false, message: sessionErr.message };
      return { ok: true, message: 'Signed in with Google' };
    }

    return { ok: false, message: 'Could not complete Google sign-in. Check Supabase redirect URLs.' };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Google sign-in failed.' };
  }
}

/** Permanently deletes the signed-in user's Supabase account and cloud backup. */
export async function deleteAccount(): Promise<AuthResult> {
  if (!supabase) return { ok: false, message: 'Cloud sync is not configured.' };
  const { error } = await supabase.rpc('delete_my_account');
  if (error) return { ok: false, message: error.message };
  await supabase.auth.signOut();
  return { ok: true, message: 'Account and cloud backup deleted' };
}
