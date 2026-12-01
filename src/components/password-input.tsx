import { Eye, EyeOff } from 'lucide-react-native';
import { Input, type InputProps } from 'panelui-native/components/input';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { useState, type Ref } from 'react';
import type { TextInputInstance } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { asInputRef } from '@/utils/input-ref';

type PasswordInputProps = Omit<InputProps, 'secureTextEntry' | 'endContent'> & {
  ref?: Ref<TextInputInstance>;
};

/** Campo password con l'occhio per mostrarla: sul telefono sbagliare una lettera è facile. */
export function PasswordInput({ ref, ...props }: PasswordInputProps) {
  const theme = useTheme();
  const [visible, setVisible] = useState(false);

  return (
    <Input
      ref={asInputRef(ref)}
      autoCapitalize="none"
      autoCorrect={false}
      {...props}
      secureTextEntry={!visible}
      endContent={
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Hide password' : 'Show password'}
          hitSlop={8}
          pressScale={0.9}
          onPress={() => setVisible((v) => !v)}>
          {visible ? (
            <EyeOff size={20} color={theme.textSecondary} strokeWidth={1.75} />
          ) : (
            <Eye size={20} color={theme.textSecondary} strokeWidth={1.75} />
          )}
        </AnimatedPressable>
      }
    />
  );
}
