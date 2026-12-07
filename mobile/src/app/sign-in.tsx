import { Redirect } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { store } from '@shared/data';
import { useFamily } from '@shared/family';
import { siteUrl } from '@shared/platform';
import { Monty } from '../components/Monty';
import { Screen } from '../components/Screen';
import { Button, Card } from '../components/ui';
import { C, F, R } from '../theme';

/** Grown-ups sign in with the account they made on the website. */
export default function SignIn() {
  const { parent } = useFamily();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  if (parent) return <Redirect href="/" />;

  const submit = async () => {
    setError(null);
    setNote(null);
    if (!email.trim() || !password) return setError('Enter your email and password.');
    setBusy(true);
    try {
      await store.signIn(email.trim(), password);
    } catch (e) {
      const msg = (e as Error).message;
      if (msg === 'EMAIL_NOT_CONFIRMED') {
        setNote(`Please confirm your email first: tap the link we sent to ${email.trim()}.`);
        store.resendConfirmation(email.trim()).catch(() => {});
      } else setError(msg);
    } finally {
      setBusy(false);
    }
  };

  const forgot = async () => {
    setError(null);
    if (!email.trim()) return setError('Enter your email first, then tap "Forgot your password?".');
    try {
      await store.requestPasswordReset(email.trim());
      setNote(`We've sent a link to ${email.trim()} to set a new password.`);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen scroll style={st.page}>
        <Monty size={130} expression="happy" />
        <Text style={st.h1}>Grown-ups, sign in</Text>
        <Card style={st.card}>
          <Text style={st.label}>Email</Text>
          <TextInput
            style={st.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="username"
            accessibilityLabel="Email"
          />
          <Text style={st.label}>Password</Text>
          <TextInput
            style={st.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
            accessibilityLabel="Password"
            onSubmitEditing={submit}
          />
          {error ? <Text style={st.error} accessibilityLiveRegion="polite">{error}</Text> : null}
          {note ? <Text style={st.note} accessibilityLiveRegion="polite">{note}</Text> : null}
          <Button label="Sign in" onPress={submit} busy={busy} />
          <Button label="Forgot your password?" kind="ghost" onPress={forgot} />
        </Card>
        <View style={{ maxWidth: 420 }}>
          <Text style={st.small}>New to Monty? Make your free family account at {siteUrl().replace(/^https?:\/\//, '')}, then sign in here.</Text>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  page: { alignItems: 'center', paddingTop: 32 },
  h1: { fontFamily: F.displayBold, fontSize: 30, color: C.ink },
  card: { width: '100%', maxWidth: 420, gap: 10 },
  label: { fontFamily: F.bodyBold, fontSize: 16, color: C.ink },
  input: { fontFamily: F.body, fontSize: 18, borderWidth: 3, borderColor: C.ink, borderRadius: R.sm, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: C.white, color: C.ink },
  error: { fontFamily: F.bodyBold, fontSize: 16, color: '#b3261e' },
  note: { fontFamily: F.bodyBold, fontSize: 16, color: C.green },
  small: { fontFamily: F.body, fontSize: 15, color: C.inkQuiet, textAlign: 'center' },
});
