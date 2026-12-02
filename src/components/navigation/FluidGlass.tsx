import React, { useMemo, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { Ionicons } from '@expo/vector-icons';

import { FolhaAcoes } from '@/components/ui/FolhaAcoes';
import { criarOpcoesNovoAlbum } from '@/utils/opcoes-criar-album';
import { usePreferences } from '@/contexts/preferences-context';

type NomeIcone = keyof typeof Ionicons.glyphMap;

/**
 * expo-router não expõe publicamente o tipo `BottomTabBarProps` do bottom-tabs que ele
 * vendoriza internamente (só o componente `Tabs` é re-exportado). Declaramos aqui só o
 * subconjunto de campos que este componente realmente usa; o objeto real que o
 * `tabBar={(props) => <FluidGlass {...props} />}` injeta é estruturalmente compatível.
 */
interface FluidGlassProps {
  state: {
    index: number;
    routes: { key: string; name: string }[];
  };
  emitter: {
    // A assinatura real do bottom-tabs é genérica sobre um mapa de eventos que o
    // expo-router não exporta publicamente; `any` aqui evita depender desse tipo interno
    // enquanto mantém o restante de `FluidGlassProps` (o que este componente realmente lê) tipado.
    emit(evento: any): any;
  };
  /** SDK 58: substitui o antigo `navigation.navigate(route.name)` na tab bar customizada. */
  navigateToTab(chaveRota: string): void;
  insets: { bottom: number };
}

const ICONES_POR_ROTA: Record<string, { ativo: NomeIcone; inativo: NomeIcone }> = {
  index: { ativo: 'images', inativo: 'images-outline' },
  favoritos: { ativo: 'star', inativo: 'star-outline' },
  perfil: { ativo: 'person-circle', inativo: 'person-circle-outline' },
};

const ROTA_CRIAR_ALBUM = 'criar';

const ROTULOS_POR_ROTA: Record<string, string> = {
  index: 'Álbuns',
  favoritos: 'Favoritos',
  perfil: 'Personalização',
  criar: 'Criar álbum ou entrar por QR Code',
};
const COR_ATIVA = '#4A3A35';
const COR_INATIVA = '#B0A6A4';

/** Barra de navegação inferior flutuante com efeito de vidro líquido (iOS 26+, com fallback nas demais plataformas). */
export default function FluidGlass({ state, emitter, navigateToTab, insets }: FluidGlassProps) {
  const vidroNativoDisponivel = Platform.OS === 'ios' && isLiquidGlassAvailable();
  const { temaEscuro, modoDaltonico } = usePreferences();
  const [folhaCriarVisivel, setFolhaCriarVisivel] = useState(false);
  const opcoesCriarAlbum = useMemo(() => criarOpcoesNovoAlbum(), []);

  return (
    <View className="absolute bottom-0 left-0 right-0 items-center" style={{ paddingBottom: insets.bottom || 12 }} pointerEvents="box-none">
      <GlassView
        glassEffectStyle="regular"
        isInteractive
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '88%',
            maxWidth: 360,
            height: 64,
            paddingHorizontal: 16,
            borderRadius: 32,
          },
          !vidroNativoDisponivel && {
            backgroundColor: temaEscuro ? 'rgba(37, 33, 36, 0.94)' : 'rgba(255, 255, 255, 0.9)',
            borderWidth: 1,
            borderColor: temaEscuro ? '#40383C' : '#EFEAE7',
            shadowColor: temaEscuro ? '#000000' : '#4A3A35',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.15,
            shadowRadius: 16,
            elevation: 8,
          },
        ]}
      >
        {state.routes.map((route, index) => {
          const emFoco = state.index === index;
          const ehBotaoCriarAlbum = route.name === ROTA_CRIAR_ALBUM;

          if (ehBotaoCriarAlbum) {
            return (
              <Pressable
                key={route.key}
                onPress={() => setFolhaCriarVisivel(true)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={ROTULOS_POR_ROTA[route.name]}
                className="h-full flex-1 items-center justify-center"
              >
                <View className={`h-11 w-11 items-center justify-center rounded-full ${modoDaltonico ? 'bg-memento-accessible-accent' : 'bg-memento-action'}`}>
                  <Ionicons name="add" size={26} color="#FFFFFF" />
                </View>
              </Pressable>
            );
          }

          const aoPressionar = () => {
            const evento = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!emFoco && !evento.defaultPrevented) {
              navigateToTab(route.key);
            }
          };

          const icones = ICONES_POR_ROTA[route.name] ?? ICONES_POR_ROTA.index;

          return (
            <Pressable
              key={route.key}
              onPress={aoPressionar}
              hitSlop={8}
              accessibilityRole="tab"
              accessibilityLabel={ROTULOS_POR_ROTA[route.name]}
              accessibilityState={{ selected: emFoco }}
              className="h-full flex-1 items-center justify-center"
            >
              <Ionicons
                name={emFoco ? icones.ativo : icones.inativo}
                size={24}
                color={emFoco ? (temaEscuro ? '#FFF8F6' : COR_ATIVA) : (temaEscuro ? '#A99DA2' : COR_INATIVA)}
              />
            </Pressable>
          );
        })}
      </GlassView>

      <FolhaAcoes
        visivel={folhaCriarVisivel}
        titulo="Novo álbum"
        alturaFracao={0.25}
        opcoes={opcoesCriarAlbum}
        aoFechar={() => setFolhaCriarVisivel(false)}
      />
    </View>
  );
}
