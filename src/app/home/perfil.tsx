import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
  Alert,
  Linking,
  ScrollView,
  Switch,
  TouchableOpacity,
  View,
} from "react-native";

import { AccessibleText } from "@/components/ui/AccessibleText";
import { ImagemAutenticada } from "@/components/ui/ImagemAutenticada";
import { SafeAreaView } from "react-native-safe-area-context";

import { FolhaAcoes, type OpcaoFolhaAcoes } from "@/components/ui/FolhaAcoes";
import { Input } from "@/components/ui/Input";
import { usePreferences } from "@/contexts/preferences-context";
import { useAuth } from "@/features/auth/context/auth-context";
import { validarNomeUsuario } from "@/features/auth/utils/validacao";
import { mensagemDeErro } from "@/services/api/erros";

const COR_SAIR = "#B3263E";

const AVATAR_PADRAO = "https://picsum.photos/seed/perfil/200/200";

const OPCOES_IMAGEM: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.8,
};

export default function TelaPersonalizacao() {
  const { usuario, atualizarNomeUsuario, trocarFotoPerfil, removerFotoPerfil, sair } = useAuth();
  const [nomeEdicao, setNomeEdicao] = useState("");
  const [editandoNome, setEditandoNome] = useState(false);
  const [salvandoNome, setSalvandoNome] = useState(false);
  const [enviandoFoto, setEnviandoFoto] = useState(false);
  const { temaEscuro, setTemaEscuro, textoMaior, setTextoMaior, modoDaltonico, setModoDaltonico } = usePreferences();

  const [folhaFotoVisivel, setFolhaFotoVisivel] = useState(false);

  function avisarPermissaoNegada(recurso: string) {
    Alert.alert(
      "Permissão necessária",
      `Para trocar sua foto, permita o acesso a ${recurso} nas configurações do dispositivo.`,
      [
        { text: "Agora não", style: "cancel" },
        { text: "Abrir configurações", onPress: () => Linking.openSettings() },
      ],
    );
  }

  function aoEditarNome() {
    setNomeEdicao(usuario?.nomeUsuario ?? "");
    setEditandoNome(true);
  }

  async function aoSalvarNome() {
    const novoNome = nomeEdicao.trim();
    if (novoNome === usuario?.nomeUsuario) {
      setEditandoNome(false);
      return;
    }

    const erroValidacao = validarNomeUsuario(novoNome);
    if (erroValidacao) {
      Alert.alert("Nome de usuário inválido", erroValidacao);
      return;
    }

    setSalvandoNome(true);
    try {
      await atualizarNomeUsuario(novoNome);
      setEditandoNome(false);
    } catch (erro) {
      Alert.alert("Não foi possível salvar o nome", mensagemDeErro(erro));
    } finally {
      setSalvandoNome(false);
    }
  }

  async function enviarFoto(foto: ImagePicker.ImagePickerAsset) {
    setEnviandoFoto(true);
    try {
      await trocarFotoPerfil({ uri: foto.uri, nome: foto.fileName, tipo: foto.mimeType });
    } catch (erro) {
      Alert.alert("Não foi possível trocar a foto", mensagemDeErro(erro));
    } finally {
      setEnviandoFoto(false);
    }
  }

  async function aoEscolherDaGaleria() {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissao.granted) {
      avisarPermissaoNegada("suas fotos");
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync(OPCOES_IMAGEM);
    if (!resultado.canceled && resultado.assets[0]) {
      await enviarFoto(resultado.assets[0]);
    }
  }

  async function aoTirarFoto() {
    const permissao = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissao.granted) {
      avisarPermissaoNegada("a câmera");
      return;
    }

    const resultado = await ImagePicker.launchCameraAsync(OPCOES_IMAGEM);
    if (!resultado.canceled && resultado.assets[0]) {
      await enviarFoto(resultado.assets[0]);
    }
  }

  async function aoDeletarFoto() {
    if (!usuario?.fotoPerfilUrl) return;
    setEnviandoFoto(true);
    try {
      await removerFotoPerfil();
    } catch (erro) {
      Alert.alert("Não foi possível remover a foto", mensagemDeErro(erro));
    } finally {
      setEnviandoFoto(false);
    }
  }

  const opcoesFotoPerfil: OpcaoFolhaAcoes[] = [
    {
      chave: "tirar-foto",
      rotulo: "Tirar foto",
      icone: { familia: "feather", nome: "camera" },
      aoSelecionar: aoTirarFoto,
    },
    {
      chave: "escolher-galeria",
      rotulo: "Escolher da galeria",
      icone: { familia: "feather", nome: "image" },
      aoSelecionar: aoEscolherDaGaleria,
    },
    {
      chave: "deletar-foto",
      rotulo: "Deletar foto",
      icone: { familia: "feather", nome: "trash-2" },
      aoSelecionar: aoDeletarFoto,
      destrutiva: true,
    },
  ];

  function aoSairDaConta() {
    Alert.alert("Sair da conta", "Deseja realmente sair da sua conta?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Sair",
        style: "destructive",
        // O layout raiz leva de volta ao login quando a sessão é encerrada.
        onPress: () => void sair(),
      },
    ]);
  }

  return (
    <SafeAreaView className="flex-1 bg-memento-canvas dark:bg-memento-canvas-dark" edges={["top"]}>
      <ScrollView
        contentContainerClassName="px-6 pb-36 pt-6"
        showsVerticalScrollIndicator={false}
      >
        <AccessibleText className="mb-6 text-[22px] font-bold text-memento-ink dark:text-memento-ink-dark">
          Personalização
        </AccessibleText>

        <View className="mb-8 items-center">
          <View className="h-24 w-24">
            <ImagemAutenticada
              url={usuario?.fotoPerfilUrl}
              fonteAlternativa={AVATAR_PADRAO}
              style={{
                width: 96,
                height: 96,
                borderRadius: 48,
                backgroundColor: temaEscuro ? "#40383C" : "#EFEAE7",
                opacity: enviandoFoto ? 0.5 : 1,
              }}
              contentFit="cover"
            />
            <TouchableOpacity
              className={`absolute bottom-0 right-0 h-[30px] w-[30px] items-center justify-center rounded-full border-2 border-memento-canvas ${modoDaltonico ? 'bg-memento-accessible-accent' : 'bg-memento-action'}`}
              onPress={() => setFolhaFotoVisivel(true)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Alterar foto de perfil"
            >
              <Feather name="edit-2" size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {editandoNome ? (
            <View className="mt-4 w-full max-w-xs flex-row items-center justify-center gap-3">
              <Input
                value={nomeEdicao}
                onChangeText={setNomeEdicao}
                autoFocus
                autoCapitalize="none"
                autoCorrect={false}
                onSubmitEditing={aoSalvarNome}
                containerStyle={{ flex: 1, marginBottom: 0 }}
              />
              <TouchableOpacity onPress={aoSalvarNome} disabled={salvandoNome}>
              <AccessibleText className={`text-sm font-semibold ${modoDaltonico ? 'text-memento-accessible-accent' : 'text-memento-accent'}`}>
                  {salvandoNome ? "Salvando..." : "Salvar"}
                </AccessibleText>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              className="mt-4 flex-row items-center justify-center gap-2"
              onPress={aoEditarNome}
            >
              <AccessibleText className="text-lg font-semibold text-memento-ink dark:text-memento-ink-dark">
                {usuario?.nomeUsuario}
              </AccessibleText>
              <Feather name="edit-2" size={14} color={temaEscuro ? "#C9BCB8" : "#8A7A75"} />
            </TouchableOpacity>
          )}
        </View>

        <View className="rounded-3xl bg-white px-5 shadow-lg shadow-black/5 dark:bg-memento-surface-dark">
          <LinhaConfiguracao
            titulo="Tema escuro"
            valor={temaEscuro}
            aoAlterar={setTemaEscuro}
            temaEscuro={temaEscuro}
          />
          <LinhaConfiguracao
            titulo="Modo daltônico"
            valor={modoDaltonico}
            aoAlterar={setModoDaltonico}
            temaEscuro={temaEscuro}
            modoDaltonico={modoDaltonico}
          />
          {modoDaltonico && (
            <AccessibleText className="-mt-2 border-b border-memento-line pb-4 pr-10 text-xs text-memento-muted dark:border-memento-line-dark dark:text-memento-muted-dark">
              Usa azul nas ações e laranja nos avisos, com ícones e rótulos para reforçar a diferença.
            </AccessibleText>
          )}
          <LinhaConfiguracao
            titulo="Texto maior (acessibilidade)"
            valor={textoMaior}
            aoAlterar={setTextoMaior}
            temaEscuro={temaEscuro}
            ultima
          />
        </View>

        <TouchableOpacity
          className="mt-6 flex-row items-center justify-center gap-2 py-4"
          onPress={aoSairDaConta}
          accessibilityRole="button"
          accessibilityLabel="Sair da conta"
        >
          <Feather name="log-out" size={18} color={temaEscuro ? (modoDaltonico ? '#FF9A7A' : '#E0637A') : (modoDaltonico ? '#A33A00' : COR_SAIR)} />
          <AccessibleText className={`text-[15px] font-semibold ${modoDaltonico ? 'text-memento-accessible-danger dark:text-memento-accessible-danger-dark' : 'text-memento-danger dark:text-memento-danger-dark'}`}>
            Sair da conta
          </AccessibleText>
        </TouchableOpacity>
      </ScrollView>

      <FolhaAcoes
        visivel={folhaFotoVisivel}
        titulo="Alterar foto de perfil"
        alturaFracao={0.5}
        opcoes={opcoesFotoPerfil}
        aoFechar={() => setFolhaFotoVisivel(false)}
      />
    </SafeAreaView>
  );
}

interface LinhaConfiguracaoProps {
  titulo: string;
  valor: boolean;
  aoAlterar: (valor: boolean) => void;
  temaEscuro: boolean;
  modoDaltonico?: boolean;
  ultima?: boolean;
}

function LinhaConfiguracao({
  titulo,
  valor,
  aoAlterar,
  temaEscuro,
  modoDaltonico = false,
  ultima,
}: LinhaConfiguracaoProps) {
  return (
    <View
      className={`flex-row items-center justify-between py-[18px] ${ultima ? "" : "border-b border-memento-line dark:border-memento-line-dark"}`}
    >
      <AccessibleText className="text-[15px] text-memento-ink dark:text-memento-ink-dark">{titulo}</AccessibleText>
      <Switch
        value={valor}
        onValueChange={aoAlterar}
        trackColor={{ false: temaEscuro ? "#40383C" : "#EFEAE7", true: modoDaltonico ? "#005A9C" : "#F29CBA" }}
        thumbColor="#FFFFFF"
        accessibilityLabel={titulo}
        accessibilityState={{ checked: valor }}
      />
    </View>
  );
}
