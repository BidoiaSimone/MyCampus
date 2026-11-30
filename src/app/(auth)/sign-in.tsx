import { router } from 'expo-router';
import { Alert } from 'panelui-native/components/alert';
import { Button } from 'panelui-native/components/button';
import { Input } from 'panelui-native/components/input';
import { useRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';

import { AuthScreen } from '@/components/auth-screen';
import { PasswordInput } from '@/components/password-input';
import { signIn } from '@/data/auth';
import { authErrorMessage } from '@/utils/auth-errors';
import { hasErrors, validateSignIn } from '@/utils/auth-validation';

/** Accesso con email e password. Se va bene, il layout principale porta da solo alla home. */
export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string>();
  const passwordRef = useRef<TextInputInstance>(null);

  // Gli errori dei campi compaiono dopo il primo tentativo, poi si aggiornano mentre si scrive.
  const errors = submitted ? validateSignIn({ email, password }) : {};

  async function submit() {
    setSubmitted(true);
    setFormError(undefined);
    if (hasErrors(validateSignIn({ email, password }))) return;

    setLoading(true);
    try {
      await signIn({ email, password });
      // Niente navigazione qui: la sessione cambia e le route protette fanno il resto.
    } catch (error) {
      setFormError(authErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthScreen
      title="Welcome back"
      subtitle="Sign in with the email you used to register."
      footer={
        <Button variant="ghost" onPress={() => router.replace('/sign-up')}>
          New here? Create an account
        </Button>
      }>
      {formError ? (
        <Alert variant="destructive" accessibilityLiveRegion="polite">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Description>{formError}</Alert.Description>
          </Alert.Content>
        </Alert>
      ) : null}

      <Input
        label="Email"
        placeholder="name@stud.unive.it"
        value={email}
        onChangeText={setEmail}
        errorMessage={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
        avoidKeyboard
      />
      <PasswordInput
        ref={passwordRef}
        label="Password"
        value={password}
        onChangeText={setPassword}
        errorMessage={errors.password}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
        avoidKeyboard
      />

      <Button size="lg" fullWidth loading={loading} onPress={submit}>
        Sign in
      </Button>
    </AuthScreen>
  );
}
