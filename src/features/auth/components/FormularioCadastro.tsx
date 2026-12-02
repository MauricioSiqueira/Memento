import React from 'react';
import { View } from 'react-native';

import { AccessibleText } from '@/components/ui/AccessibleText';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  useFormularioCadastro,
  type ErrosFormularioCadastro,
  type ValoresFormularioCadastro,
} from '@/features/auth/hooks/use-formulario-cadastro';
import { TAMANHO_MAXIMO_SENHA } from '@/features/auth/utils/validacao';

interface FormularioCadastroProps {
  aoCadastrar: (valores: ValoresFormularioCadastro) => void | ErrosFormularioCadastro | Promise<void | ErrosFormularioCadastro>;
}

export function FormularioCadastro({ aoCadastrar }: FormularioCadastroProps) {
  const { valores, erros, enviando, alterarCampo, submeter } = useFormularioCadastro({ aoCadastrar });

  return (
    <View className="w-full">
      <Input
        iconName="user"
        placeholder="Nome de usuário"
        autoCapitalize="none"
        autoCorrect={false}
        value={valores.nomeUsuario}
        onChangeText={(texto) => alterarCampo('nomeUsuario', texto)}
        mensagemErro={erros.nomeUsuario}
      />

      <Input
        iconName="mail"
        placeholder="E-mail"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        value={valores.email}
        onChangeText={(texto) => alterarCampo('email', texto)}
        mensagemErro={erros.email}
      />

      <AccessibleText className="-mt-1 mb-2 ml-1 text-sm text-memento-muted dark:text-memento-muted-dark">
        A senha precisa ter de 8 a 16 caracteres, com letra maiúscula, minúscula, número e símbolo.
      </AccessibleText>
      <Input
        iconName="lock"
        placeholder="Senha"
        isPassword
        maxLength={TAMANHO_MAXIMO_SENHA}
        value={valores.senha}
        onChangeText={(texto) => alterarCampo('senha', texto)}
        mensagemErro={erros.senha}
      />

      <Input
        iconName="lock"
        placeholder="Confirmar senha"
        isPassword
        maxLength={TAMANHO_MAXIMO_SENHA}
        value={valores.confirmarSenha}
        onChangeText={(texto) => alterarCampo('confirmarSenha', texto)}
        mensagemErro={erros.confirmarSenha}
      />

      <Input
        iconName="calendar"
        placeholder="Data de nascimento (dd/mm/aaaa)"
        keyboardType="number-pad"
        maxLength={10}
        value={valores.dataNascimento}
        onChangeText={(texto) => alterarCampo('dataNascimento', texto)}
        mensagemErro={erros.dataNascimento}
      />

      <Button title="Criar conta" className="mt-2" loading={enviando} onPress={submeter} />
    </View>
  );
}
