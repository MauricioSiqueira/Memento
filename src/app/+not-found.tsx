import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import { AccessibleText } from '@/components/ui/AccessibleText';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/context/auth-context';

/** Exibida para qualquer rota que não existe (ex.: link de convite ou endereço digitado errado). */
export default function TelaNaoEncontrada() {
  const { status } = useAuth();
  return (
    <View className="flex-1 items-center justify-center bg-memento-canvas px-8 dark:bg-memento-canvas-dark">
      <Ionicons name="images-outline" size={72} color="#7A6C68" accessibilityElementsHidden importantForAccessibility="no" />
      <AccessibleText accessibilityRole="header" className="mb-2 mt-6 text-center text-2xl font-bold text-memento-ink dark:text-memento-ink-dark">
        Não encontramos esta página
      </AccessibleText>
      <AccessibleText className="mb-8 text-center text-base text-memento-muted dark:text-memento-muted-dark">
        O endereço pode estar errado ou o álbum foi removido. Volte para a sua lista e tente de novo.
      </AccessibleText>
      <Button title={status === 'autenticado' ? 'Voltar para meus álbuns' : 'Ir para o login'} onPress={() => router.replace(status === 'autenticado' ? '/home' : '/')} />
    </View>
  );
}
