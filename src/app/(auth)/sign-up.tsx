import { router } from 'expo-router';
import { Alert } from 'panelui-native/components/alert';
import { Button } from 'panelui-native/components/button';
import { Input } from 'panelui-native/components/input';
import { useRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';

import { AuthScreen } from '@/components/auth-screen';
import { PasswordInput } from '@/components/password-input';
import { signUp } from '@/data/auth';
import { asInputRef } from '@/utils/input-ref';
import { authErrorMessage } from '@/utils/auth-errors';
import {
  hasErrors,
  MAX_NAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  validateSignUp,
} from '@/utils/auth-validation';

/**
 * Registrazione. Il database crea il profilo da `student` con il nome inserito qui e la sessione
 * si apre subito (niente email di conferma): le route protette portano alla home.
 */
export default function SignUpScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string>();
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  const errors = submitted ? validateSignUp({ name, email, password }) : {};

  async function submit() {
    setSubmitted(true);
    setFormError(undefined);
    if (hasErrors(validateSignUp({ name, email, password }))) return;

    setLoading(true);
    try {
      await signUp({ name, email, password });
      // La sessione è aperta: le route protette portano alla home.
    } catch (error) {
      setFormError(authErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthScreen
      title="Create your account"
      subtitle="It takes a minute, and you’re in."
      footer={
        <Button variant="ghost" onPress={() => router.replace('/sign-in')}>
          Already have an account? Sign in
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
        label="Name"
        placeholder="How should we call you?"
        value={name}
        onChangeText={setName}
        errorMessage={errors.name}
        maxLength={MAX_NAME_LENGTH}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => emailRef.current?.focus()}
        avoidKeyboard
      />
      <Input
        ref={asInputRef(emailRef)}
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
        description={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        value={password}
        onChangeText={setPassword}
        errorMessage={errors.password}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={submit}
        avoidKeyboard
      />

      <Button size="lg" fullWidth loading={loading} onPress={submit}>
        Create account
      </Button>
    </AuthScreen>
  );
}
