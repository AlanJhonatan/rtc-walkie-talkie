# AGENTS.md — Arquitetura, Stack & Diretrizes de UI

## 1. Stack & Primitivos

- **Framework:** React + TypeScript (Mobile-First).
- **UI Primitives:** `@base-ui/react` puro (sem shadcn/ui pré-instalado, sem Radix UI).
  - **Regra crítica:** Nunca use `asChild`. Utilize sempre a prop `render` e `useRender` do Base UI, além dos `data-*` attributes nativos de estado (`data-open`, `data-pressed`, `data-disabled`, etc.).
- **Tokens & Estilização:** Consumir estritamente as variáveis semânticas definidas em `src/styles/tokens.css` e seguir o `DESIGN.md` da raiz. Nunca usar cores ou valores _hardcoded_.

---

## 2. Organização de Pastas (Feature-Based + Colocation)

```text
src/
├── components/
│   └── ui/                  # Wrappers puros do @base-ui/react estilizados com tokens
│       ├── button.tsx
│       ├── drawer.tsx
│       ├── input.tsx
│       └── toast.tsx
│
├── features/                # Cada fluxo/domínio do produto (espelha o arquivo de fluxo)
│   └── <feature-name>/
│       ├── components/      # Blocos exclusivos desta tela (colocalizados)
│       ├── hooks/           # Estado e regras de negócio desta feature
│       └── <feature>-screen.tsx  # Compositor fino da tela
│
├── layouts/                 # Molduras persistentes (mobile-shell, bottom-nav)
├── styles/
│   └── tokens.css           # Paleta, tipografia, espaçamentos e raios de borda
└── lib/                     # Utilitários puros (formatação, helpers)
```

### Regras de Modularização

1. **Telas finas (`*-screen.tsx`):** Arquivos de tela atuam apenas como compositores de layout, importando blocos de `./components/` e controlando o ritmo vertical (`--space-section`). Não escreva telas monolíticas com centenas de linhas.
2. **Colocalização por padrão:** Todo subcomponente criado para uma tela nasce dentro de `src/features/<feature>/components/`.
3. **Regra de promoção (3x):** Só mova um componente para `src/components/ui/` se ele for reutilizado em 2 ou mais features distintas e não contiver lógica de negócio.
4. **Separação UI vs. Domínio:** `src/components/ui/drawer.tsx` encapsula apenas a casca visual e acessível do `@base-ui/react/drawer`; o conteúdo e a lógica ficam em `src/features/<feature>/components/<nome>-drawer.tsx`.

---

## 3. Fluxo de Trabalho & Skills

### Passo 1: Planejamento & Fluxo

- Antes de implementar features complexas ou alterar fluxos de tela, utilize `/grill-me` para resolver ambiguidades de navegação, estados vazios (_empty states_), carregamento e erros.

### Passo 2: Construção Visual (`Impeccable` + `Base UI`)

- Leia `DESIGN.md` e `PRODUCT.md` antes de criar ou editar qualquer interface.
- Ao construir telas, use a skill `base-ui` para garantir composição nativa e `/impeccable craft` para aplicar a direção visual.
- Para calibrar intensidade visual sem refazer do zero, utilize `/impeccable quieter` (mais respiro e leveza) ou `/impeccable bolder` (mais contraste e presença).
- **Anti-Slop:** Evite estética genérica de IA (fontes padrão como `Inter`, espaçamento uniforme `gap-4` em toda a hierarquia, cards aninhados com borda, sombras pesadas ou bordas grossas sem propósito).

### Passo 3: Polimento Tátil & Revisão (`Emil Kowalski` + `Impeccable`)

- Após a estrutura visual estar pronta, aplique `/emil-design-eng` e `/mobile-native` para refinar áreas de toque (mínimo `44px`), alinhamento óptico e detalhes de iOS/Android.
- Use `/gestures` e `/animate` para dar física natural a _drawers_ e transições (preferindo propriedades compostas `transform` e `opacity` abaixo de 300ms).
- Antes de finalizar, rode `/break-ui` (testar textos longos e listas vazias) e `/impeccable audit` + `/impeccable polish`.
