# VEIL - Documentação Técnica Completa

## Visão Geral

VEIL é uma landing page de horror psicológico para um jogo indie. O site utiliza uma combinação de efeitos visuais, sonoros e manipulação do navegador para criar uma experiência imersiva e inquietante que simula uma "falha na realidade".

---

## Arquitetura do Sistema

### Arquivos Principais

- **[index.html](file:///c:/Users/JoãoCassanji/Desktop/veil/index.html)** - Estrutura HTML da página
- **[style.css](file:///c:/Users/JoãoCassanji/Desktop/veil/style.css)** - Estilos visuais e animações CSS
- **[script.js](file:///c:/Users/JoãoCassanji/Desktop/veil/script.js)** - Lógica de glitches e sistema de áudio procedural

---

## Sistema de Configuração (`glitchConfig`)

Todos os efeitos são controlados por um objeto central no topo do `script.js`:

### 1. Glitches Visuais

#### Random Glitch (Título)
- **Efeito**: Text-shadow RGB deslocado no título principal
- **Parâmetros**:
  - `intervalMin/Max`: 1.5-4.5s entre verificações
  - `probability`: 100% de chance
  - `durationMin/Max`: 0.05-0.25s de duração

#### Truth Flash (Mensagens Ocultas)
- **Efeito**: Frases existenciais aparecem brevemente na tela
- **Mensagens**: Pool de 16 frases como "THEY ARE WATCHING YOU", "WAKE UP NOW"
- **Parâmetros**:
  - `intervalMin/Max`: 1.5-4.5s
  - `probability`: 30%
  - `durationMin/Max`: 0.3-0.6s

#### Text Swap (Linhas de Glitch)
- **Efeito**: Texto muda para frases crípticas com animação CSS skew/clip
- **Frases**: 8 variações como "DUST DOES NOT DREAM", "ECHOES HAVE NO VOICE"
- **Parâmetros**:
  - `interval`: 2.5s entre verificações
  - `probability`: 30%
  - `durationMin/Max`: 0.3-0.6s

#### Screen Shake (Tremor Global)
- **Efeito**: Animação `instability` aplicada ao `body`
- **Parâmetros**:
  - `intervalMin/Max`: 2.0-6.0s
  - `probability`: 80%
  - `durationMin/Max`: 0.1-0.3s

### 2. Glitches de Navegador

#### Browser Glitch
- **URL Hash**: Muda para strings como `#VOID`, `#ERROR`, `#NULL`
- **Title**: Embaralha o título da aba com caracteres aleatórios
- **Scroll Jump**: Pequenos saltos verticais na rolagem
- **Parâmetros**:
  - `intervalMin/Max`: 3.0-8.0s
  - `probability`: 50%

### 3. Meta-Glitches

#### Console Glitches
- **Efeito**: Logs falsos no DevTools (F12)
- **Mensagens**: 10 erros existenciais como:
  - `Uncaught ReferenceError: 'Self' is not defined`
  - `RealityRenderingWarning: Texture 'hope' missing`
  - `404: Purpose Not Found`
- **Parâmetros**:
  - `intervalMin/Max`: 5.0-15.0s
  - `probability`: 40%

#### DOM Glitches
- **Comentários HTML**: Injeta `<!-- WHO IS WATCHING? -->` no código
- **Corrupção de IDs**: Muda IDs para `NULL_PTR` temporariamente
- **Data Attributes**: Adiciona `data-void`, `data-entropy`, etc.
- **Parâmetros**:
  - `intervalMin/Max`: 2.0-8.0s
  - `probability`: 30%

---

## Sistema de Áudio Procedural

### Inicialização
- **Trigger**: Primeiro clique do usuário (política de autoplay dos navegadores)
- **AudioContext**: Web Audio API
- **Master Volume**: 0.30

### Componentes de Áudio

#### 1. Background Drone
- **Tipo**: Oscilador Sawtooth a 55Hz (nota Lá grave)
- **Filtro**: Lowpass a 120Hz para som escuro
- **Volume Base**: 0.04
- **Modulação de Pitch**: ±5Hz a cada 2s
- **Bursts (Swells)**:
  - `probability`: 3% a cada 2s
  - `volumeMax`: 0.5 (12.5x o volume base)
  - `duration`: 1s (subida + descida)

#### 2. Static Noise (Estática)
- **Tipo**: White noise com highpass a 1000Hz
- **Volume Base**: 0.04
- **Duração**: 0.05-0.1s
- **Probability**: 15% quando chamado
- **Bursts (Picos)**:
  - `probability`: 10%
  - `volumeMin/Max`: 0.1-0.2 (2.5-5x o volume base)

#### 3. Glitch Tones (Tons Digitais)
- **Tipo**: Square/Sawtooth aleatório
- **Frequência**: 50-100Hz
- **Volume**: 0.05
- **Duração**: 0.06s
- **Probability**: 30%

#### 4. Door Knock (Batida na Porta)
- **Síntese**: Oscilador Sine 80Hz→40Hz + ruído
- **Filtro**: Lowpass a 300Hz (som abafado/madeira)
- **Envelope**: Attack rápido (0.1s)
- **Variações**: 1, 2 ou 3 batidas
  - 40% chance de 1 batida
  - 40% chance de 2 batidas
  - 20% chance de 3 batidas
- **Parâmetros**:
  - `intervalMin/Max`: 10-15s
  - `probability`: 25%
  - `volume`: 0.8

#### 5. Whisper (Sussurro)
- **Síntese**: White noise + 2 filtros bandpass (formantes)
- **Formantes**: F1 (300-900Hz), F2 (800-2500Hz)
- **Modulação**: Frequências mudam para simular sílabas
- **Envelope**: Volume oscila para criar "consoantes"
- **Pan**: Estéreo aleatório (esquerda/direita)
- **Parâmetros**:
  - `intervalMin/Max`: 8-20s
  - `probability`: 0% (desabilitado pelo usuário)
  - `volume`: 0.2
  - `duration`: 2.0s

---

## Efeitos Visuais CSS

### Scrollbar Customizada
- **Cor Base**: #333 com borda #111
- **Animação**: `scroll-pulse` (4s loop)
- **Glitch Flash**: Branco/vermelho aos 52% da animação
- **Hover**: Brilho branco (`box-shadow`)

### Glitch-Active (Text Swap)
- **Cor**: Vermelho (#ff0000)
- **Background**: Preto
- **Animação**: `glitch-skew` (skew ±10deg)
- **Pseudo-elementos**: `::before` e `::after` com clip-path e text-shadow RGB

### Shake-Active (Screen Shake)
- **Animação**: `instability` (translate ±2px)
- **Duração**: Controlada por JS

---

## Fluxo de Execução

### 1. Carregamento da Página
```
DOMContentLoaded → Inicializa observadores de fade-in
                 → Aguarda clique do usuário
```

### 2. Primeiro Clique
```
Click → initAudio()
     → startDrone()
     → triggerKnockLoop()
     → triggerWhisperLoop()
     → triggerConsoleGlitch()
     → triggerDomGlitch()
```

### 3. Loops Contínuos
```
triggerRandomGlitch() → setTimeout → Loop
triggerTruthFlash()   → setTimeout → Loop
triggerTextSwap()     → setTimeout → Loop
triggerScreenShake()  → setTimeout → Loop
triggerBrowserGlitch()→ setTimeout → Loop
triggerConsoleGlitch()→ setTimeout → Loop
triggerDomGlitch()    → setTimeout → Loop
triggerKnockLoop()    → setTimeout → Loop
triggerWhisperLoop()  → setTimeout → Loop
```

### 4. Modulação de Áudio
```
setInterval (2s) → Pitch Drift
                 → Drone Bursts (3% chance)
```

---

## Estrutura HTML

### Seções Principais
1. **Hero Section**: Título "VEIL" com glitch-text
2. **About**: Descrição do jogo
3. **World**: Ambientação
4. **Features**: Características do jogo
5. **Protagonist**: Informações do protagonista
6. **Media**: Galeria de imagens
7. **Trailer**: Vídeo placeholder
8. **CTA**: Call-to-action para wishlist

### Elementos Especiais
- `.hidden-truth`: Elementos invisíveis para truth flash
- `.glitch-line`: Textos que sofrem text swap
- `.noise-overlay`: Overlay de ruído visual
- `.scanlines`: Linhas de varredura CRT

---

## Paleta de Cores

- **Background**: `#0a0a0a` (quase preto)
- **Texto**: `#e0e0e0` (cinza claro)
- **Accent**: `#00ffcc` (ciano)
- **Glitch Red**: `#ff0000`
- **Glitch Cyan**: `#00ffff`

---

## Performance

### Otimizações
- Fade-in com IntersectionObserver (lazy animation)
- Audio buffers gerados proceduralmente (sem arquivos)
- Timeouts com delays aleatórios para distribuir carga
- Probability checks para reduzir execuções

### Considerações
- Web Audio API: ~5-10% CPU em idle
- DOM mutations: Baixo impacto (comentários leves)
- CSS animations: GPU-accelerated

---

## Configuração Recomendada

### Para Experiência Completa
```javascript
// Audio
masterVolume: 0.30
drone.volume: 0.04
drone.burst.probability: 3-10%
knock.probability: 25-50%
whisper.probability: 20-50%

// Visual
truthFlash.probability: 30-50%
textSwap.probability: 30%
screenShake.probability: 80%

// Meta
console.probability: 40%
dom.probability: 30%
```

### Para Experiência Sutil
```javascript
// Reduzir todas as probabilities em 50%
// Aumentar intervalMin/Max em 2x
// Reduzir masterVolume para 0.15
```

---

## Compatibilidade

### Navegadores Suportados
- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ⚠️ Mobile: Funcional, mas áudio pode ter latência

### APIs Utilizadas
- Web Audio API
- IntersectionObserver
- History API (replaceState)
- CSS Custom Properties
- CSS Animations/Keyframes

---

## Troubleshooting

### Áudio Não Funciona
- **Causa**: Usuário não clicou na página
- **Solução**: Adicionar indicador visual "Click to Start"

### Console Errors
- **Causa**: Elementos não encontrados (IDs removidos)
- **Solução**: Verificar se `decrypt-btn` e `hidden-details` existem

### Performance Ruim
- **Causa**: Muitos glitches simultâneos
- **Solução**: Reduzir `probability` de todos os efeitos

---

## Manutenção

### Adicionar Novo Glitch Visual
1. Adicionar configuração em `glitchConfig`
2. Criar função `triggerNewGlitch()`
3. Chamar no `DOMContentLoaded`

### Adicionar Novo Som
1. Adicionar config em `glitchConfig.audio`
2. Criar função `playNewSound()`
3. Integrar com eventos visuais ou loop independente

### Modificar Mensagens
- **Truth Flash**: Editar array `hiddenMessages`
- **Console**: Editar array `existentialErrors`
- **DOM**: Editar array `deepComments`
- **Text Swap**: Editar array `textGlitchPhrases`

---

## Filosofia de Design

O site VEIL não é apenas uma landing page, mas uma **experiência meta-narrativa**. Cada glitch sugere que:

1. **A página está corrompida** (DOM comments, console errors)
2. **O navegador está falhando** (URL/Title glitches, scroll jumps)
3. **A realidade está quebrando** (Truth flashes, existential errors)
4. **Algo está observando** ("HE SEES YOU", "WHO IS WATCHING?")

A combinação de áudio procedural (sem arquivos externos) e manipulação do navegador cria a sensação de que o **próprio código está vivo e consciente**, quebrando a quarta parede entre o jogo e o jogador.
