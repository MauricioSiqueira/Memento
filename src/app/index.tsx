import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Link } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

import { AccessibleText } from "@/components/ui/AccessibleText";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { usePreferences } from "@/contexts/preferences-context";
import { useAuth } from "@/features/auth/context/auth-context";
import { validarEmail } from "@/features/auth/utils/validacao";
import { mensagemDeErro } from "@/services/api/erros";

export default function TelaInicial() {
  const { width: largura } = useWindowDimensions();
  const { temaEscuro, modoDaltonico } = usePreferences();
  const { entrar } = useAuth();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erroEmail, setErroEmail] = useState<string>();
  const [erroSenha, setErroSenha] = useState<string>();
  const [erroGeral, setErroGeral] = useState<string>();
  const [entrando, setEntrando] = useState(false);

  async function aoEntrar() {
    const erroDoEmail = validarEmail(email) ?? undefined;
    const erroDaSenha = senha ? undefined : "Informe sua senha.";
    setErroEmail(erroDoEmail);
    setErroSenha(erroDaSenha);
    setErroGeral(undefined);
    if (erroDoEmail || erroDaSenha) return;

    setEntrando(true);
    try {
      // Ao autenticar, o layout raiz troca as rotas públicas pelas protegidas (vai para /home).
      await entrar(email, senha);
    } catch (erro) {
      setErroGeral(mensagemDeErro(erro));
      setEntrando(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-memento-canvas dark:bg-memento-canvas-dark" edges={["top", "bottom"]}>
      {/* Fundo Ondulado (Wave) fixo na parte inferior */}
      <View className="absolute bottom-0 left-0 right-0 z-0" pointerEvents="none">
        <Svg
          height="120"
          width={largura}
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <Path
            fill={temaEscuro ? '#34252C' : '#FBE7E9'}
            fillOpacity="1"
            d="M0,256L48,261.3C96,267,192,277,288,272C384,267,480,245,576,240C672,235,768,245,864,250.7C960,256,1056,256,1152,240C1248,224,1344,192,1392,176L1440,160L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
          />
        </Svg>
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View className="flex-1 justify-center px-6">
          {/* Seção Gráfica do Cabeçalho */}
          <View className="relative z-10 mt-2 h-[180px] items-center justify-center">
            {/* Polaroid Esquerda */}
            <View className="absolute left-0 top-5 -rotate-12 bg-white p-2 pb-6 shadow-md">
              <Image
                source="https://picsum.photos/seed/sunset/200/250"
                style={{ width: 90, height: 110 }}
                contentFit="cover"
                alt="Foto de exemplo"
                role="presentation"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              />
              <AccessibleText className="absolute -bottom-2 -left-3 text-[28px]">🌸</AccessibleText>
            </View>

            {/* Polaroid Direita */}
            <View className="absolute right-0 top-10 rotate-12 bg-white p-2 pb-6 shadow-md">
              <View className="absolute -right-1 top-[-10px] z-10 h-4 w-7 rotate-[30deg] bg-[#F6BFCF]/85" />
              <Image
                source="https://picsum.photos/seed/field/200/250"
                style={{ width: 90, height: 110 }}
                contentFit="cover"
                alt="Foto de exemplo"
                role="presentation"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              />
              <AccessibleText className="absolute -bottom-1 -right-2 text-[28px]">🌸</AccessibleText>
            </View>

            {/* Nuvem e Coração Central */}
            <View className="z-10 mt-5 items-center justify-center">
            <Ionicons name="cloud-outline" size={100} color={temaEscuro ? '#FFF8F6' : '#4A3A35'} />
              <View className="absolute top-11 rounded-2xl bg-memento-canvas p-1 dark:bg-memento-canvas-dark">
                <Ionicons name="heart-outline" size={38} color="#F29CBA" />
              </View>
            </View>
          </View>

          {/* Textos */}
          <View className="z-10 mb-6 mt-5 items-center">
            <AccessibleText className="mb-2 text-2xl font-bold text-memento-ink dark:text-memento-ink-dark">Guarde o que importa.</AccessibleText>
            <AccessibleText className="text-sm text-memento-muted dark:text-memento-muted-dark">
              Compartilhe momentos. Crie{" "}
              <AccessibleText className="font-bold text-memento-ink dark:text-memento-ink-dark">memórias.</AccessibleText>
            </AccessibleText>
          </View>

          {/* Cartão do Formulário */}
          <View className="z-10 rounded-3xl bg-white p-6 shadow-lg shadow-black/5 dark:bg-memento-surface-dark">
            <Input
              iconName="mail"
              placeholder="E-mail"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={(texto) => {
                setEmail(texto);
                setErroEmail(undefined);
              }}
              mensagemErro={erroEmail}
            />
            <Input
              iconName="lock"
              placeholder="Senha"
              isPassword
              value={senha}
              onChangeText={(texto) => {
                setSenha(texto);
                setErroSenha(undefined);
              }}
              onSubmitEditing={aoEntrar}
              mensagemErro={erroSenha}
            />

            <View className="mb-4" />

            {erroGeral && (
              <AccessibleText
                className={`mb-4 text-center text-sm ${modoDaltonico ? "text-memento-accessible-danger dark:text-memento-accessible-danger-dark" : "text-memento-danger dark:text-memento-danger-dark"}`}
                accessibilityRole="alert"
              >
                {erroGeral}
              </AccessibleText>
            )}

            <Button title="Entrar" className="mb-6" loading={entrando} onPress={aoEntrar} />

            <View className="flex-row items-center justify-center">
              <AccessibleText className="text-sm text-memento-muted dark:text-memento-muted-dark">Ainda não tem uma conta? </AccessibleText>
              <Link href="/criar-conta" asChild>
                <TouchableOpacity className="min-h-11 justify-center px-1" accessibilityRole="link">
                  <AccessibleText className="text-sm font-semibold text-memento-link dark:text-memento-link-dark">Criar conta</AccessibleText>
                </TouchableOpacity>
              </Link>
            </View>
          </View>

          {/* Espaçador flexível para empurrar o conteúdo quando necessário */}
          <View className="h-5" />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
