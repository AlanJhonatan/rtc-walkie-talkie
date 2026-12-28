# Prompt — Estrutura das interfaces do Raddim

Crie uma interface web **mobile first** para um aplicativo de walkie-talkie, usando **Base UI** para os componentes interativos. A experiência deve ter **três telas conectadas** e funcionar como uma demonstração de interface, sem backend, autenticação real ou transmissão de áudio.

## Direção estrutural

- Projetar primeiro para uma coluna estreita de celular.
- No celular, ocupar toda a largura e altura disponíveis.
- Em telas maiores, manter o aplicativo centralizado em uma coluna estreita, sem expandir o conteúdo para um layout de dashboard.
- Não criar página de vendas, seção promocional, métricas comerciais, menu lateral ou qualquer estrutura típica de SaaS.
- Não definir cores ou acabamentos fora dos tokens: seguir estritamente o `DESIGN.md` (neo-brutalista, cantos vivos `0px`, amarelo `#F6C500` nos fundos de marca e ações primárias, bordas sólidas `2px solid #0C0C0C`).
- Entregar a estrutura, hierarquia dos elementos, espaçamentos assimétricos, estados, interações e arquitetura feature-based descrita no `GEMINI.md`.
- Usar conteúdo fictício simples para nomes de pessoas e canais.

## Tela 1 — Home

Construir uma tela inicial em coluna única com esta ordem:

1. **Barra superior**
   - Marca ou nome do aplicativo à esquerda.
   - Indicador de status “Online” à direita.

2. **Cabeçalho da tela**
   - Pequeno rótulo contextual, como “Your radio”.
   - Título “Pick a channel”.
   - Texto curto de apoio.

3. **Formulário de identificação**
   - Ícone associado ao perfil ou rádio.
   - Rótulo “Display name”.
   - Texto auxiliar curto.
   - Campo de texto para o nome.
   - Botão “Save”.
   - Mensagem de confirmação após salvar.

4. **Lista de canais próximos**
   - Cabeçalho “Nearby channels”.
   - Contador de pessoas online.
   - Lista vertical com seis canais.
   - Cada item deve conter:
     - Ícone do canal.
     - Nome do canal.
     - Quantidade de pessoas.
     - Indicador curto de atividade.
     - Botão “Join”.
   - Alguns canais devem mostrar um indicador de cadeado e o rótulo “Locked”; os demais ficam sem esse indicador.

5. **Rodapé compacto**
   - Informação de que a interface é uma demonstração de áudio.
   - Número total de canais.

### Interação de canal protegido

- Ao tocar em “Join” em um canal aberto, navegar diretamente para a tela “On channel”.
- Ao tocar em “Join” em um canal protegido, abrir uma **bandeja inferior usando Base UI Dialog**.
- A bandeja deve conter:
  - Alça visual superior.
  - Botão de fechar.
  - Ícone de cadeado.
  - Rótulo “Private channel”.
  - Nome do canal.
  - Texto explicativo.
  - Campo “Channel password”.
  - Botão “Unlock & join”.
  - Nota informando que a senha é apenas demonstrativa.
- Após enviar o formulário, navegar para a tela “On channel”.

## Tela 2 — On channel

Criar a tela principal da conversa, ocupando toda a altura do aplicativo, com esta estrutura:

1. **Barra superior do canal**
   - Botão para sair ou voltar à home.
   - Título unificado `{channel.name} | {channel.code}` e quantidade de participantes.
   - Botão de informações que abre a tela “Channel details”.

2. **Linha de duração e status do usuário**
   - Avatar e nome do usuário atual à esquerda.
   - Cronômetro no formato `HH:MM:SS` no centro, iniciado ao entrar no canal.
   - Indicador “Connected” à direita.

3. **Estado atual**
   - Indicador central “Channel is clear”.
   - Quando o botão de falar estiver pressionado, substituir por “You’re transmitting”.

4. **Participantes**
   - Fileira horizontal centralizada de avatares arredondados e parcialmente sobrepostos.
   - Usar **Base UI Avatar**.
   - Incluir tooltip com o nome de cada pessoa usando **Base UI Tooltip**.
   - Mostrar o avatar do usuário atual ao final da fileira.
   - Exibir abaixo a quantidade de pessoas conectadas.

5. **Área principal de Push to Talk**
   - Ocupa o espaço central disponível.
   - Um grande botão circular no centro.
   - Ícone de microfone.
   - Texto “Hold to talk”.
   - Texto auxiliar “Push to talk”.
   - Ao pressionar e segurar, mudar o estado para “You’re live”.
   - Ao soltar, retornar ao estado inicial.
   - Aceitar interação por toque, mouse e tecla Espaço.
   - Exibir uma dica curta sobre o uso da tecla Espaço.

6. **Controle de áudio inferior**
   - Botão para silenciar e reativar o alto-falante.
   - Slider horizontal de volume usando **Base UI Slider**.
   - Valor numérico do volume em porcentagem.

7. **Rodapé**
   - Código do canal à esquerda.
   - Link ou botão “Channel details” à direita.

## Tela 3 — Channel details

Criar uma tela rolável em coluna única com:

1. **Barra de navegação**
   - Botão circular “Back to channel” à esquerda.
   - Título “Channel info” centralizado.
   - Marca ou ícone do aplicativo à direita.

2. **Resumo do canal**
   - Ícone do canal.
   - Código do canal.
   - Nome do canal.
   - Descrição curta.
   - Indicador “Open channel” ou “Password locked”, conforme o canal selecionado.

3. **Lista de participantes**
   - Título “On this channel”.
   - Texto auxiliar “Tuned in right now”.
   - Contador de participantes.
   - Linhas verticais com:
     - Avatar.
     - Nome.
     - Função ou estado, como “Host” ou “Listening”.
     - Indicador de presença.
   - Identificar o usuário atual com “You”.

4. **Preferências do usuário**
   - Título “Your radio”.
   - Texto auxiliar curto.
   - Linha “Channel notifications” com descrição e **Base UI Switch**.
   - Linha “Speaker volume” com valor em porcentagem.
   - Botão de silenciar.
   - **Base UI Slider** para volume.

5. **Código do canal**
   - Rótulo “Channel code”.
   - Código em destaque estrutural.
   - Texto explicativo.
   - Botão “Copy channel code”.
   - Após copiar, mostrar a confirmação “Copied to clipboard”.

6. **Saída**
   - Botão “Leave channel” ocupando toda a largura.
   - Ao acionar, voltar para a home.

## Navegação e estados

- Home → canal aberto → On channel.
- Home → canal protegido → bandeja de senha → On channel.
- On channel → botão de informações → Channel details.
- Channel details → Back to channel → On channel.
- On channel ou Channel details → Leave channel → Home.
- Preservar o nome e o canal escolhido durante a navegação.
- Os botões, campos, sliders, switch, cronômetro e estados de Push to Talk devem responder na interface.
- Não implementar chamada de áudio, contas, permissões reais ou persistência no servidor.

## Resultado esperado

Entregar exatamente essas três telas, com componentes acessíveis, estrutura mobile first, navegação funcional e estados de demonstração. Não adicionar outras páginas, seções de marketing, recursos administrativos ou especificações visuais de cor.
