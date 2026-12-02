import React, { useState } from 'react';
import { View, TextInput, TextInputProps, TouchableOpacity, ViewStyle, StyleProp } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { AccessibleText } from '@/components/ui/AccessibleText';
import { usePreferences } from '@/contexts/preferences-context';

interface InputProps extends TextInputProps {
  iconName?: keyof typeof Feather.glyphMap;
  isPassword?: boolean;
  mensagemErro?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export function Input({ iconName, isPassword, mensagemErro, containerStyle, style, ...rest }: InputProps) {
  const [isSecure, setIsSecure] = useState(isPassword);
  const { textoMaior, temaEscuro, modoDaltonico } = usePreferences();
  const temErro = Boolean(mensagemErro);

  return (
    <View className="mb-4" style={containerStyle}>
      <View className={`h-14 flex-row items-center rounded-2xl border bg-memento-canvas px-4 dark:bg-memento-surface-dark ${temErro ? (modoDaltonico ? 'border-memento-accessible-danger dark:border-memento-accessible-danger-dark' : 'border-memento-danger dark:border-memento-danger-dark') : 'border-memento-field dark:border-memento-field-dark'}`}>
        {iconName && (
          <Feather name={iconName} size={20} color={temaEscuro ? '#FFF8F6' : '#4A3A35'} style={{ marginRight: 12 }} />
        )}
        <TextInput
          className={`flex-1 ${textoMaior ? 'text-lg' : 'text-base'} text-memento-ink dark:text-memento-ink-dark`}
          style={style}
          placeholderTextColor={temaEscuro ? '#A99DA2' : '#7A6C68'}
          accessibilityLabel={rest.accessibilityLabel ?? rest.placeholder}
          accessibilityState={{ disabled: rest.editable === false }}
          aria-invalid={temErro}
          secureTextEntry={isSecure}
          {...rest}
        />
        {isPassword && (
          <TouchableOpacity onPress={() => setIsSecure(!isSecure)} className="h-11 w-11 items-center justify-center" accessibilityRole="button" accessibilityLabel={isSecure ? 'Mostrar senha' : 'Ocultar senha'}>
            <Feather name={isSecure ? "eye-off" : "eye"} size={20} color={temaEscuro ? '#FFF8F6' : '#4A3A35'} />
          </TouchableOpacity>
        )}
      </View>
      {temErro && (
        <View className="ml-1 mt-1.5 flex-row items-start gap-1.5" accessibilityRole="alert" accessibilityLiveRegion="polite">
          <Feather name="alert-circle" size={14} color={temaEscuro ? (modoDaltonico ? '#FF9A7A' : '#E0637A') : (modoDaltonico ? '#A33A00' : '#B3263E')} style={{ marginTop: 1 }} />
          <AccessibleText className={`flex-1 text-sm ${modoDaltonico ? 'text-memento-accessible-danger dark:text-memento-accessible-danger-dark' : 'text-memento-danger dark:text-memento-danger-dark'}`}>{`Erro: ${mensagemErro}`}</AccessibleText>
        </View>
      )}
    </View>
  );
}
