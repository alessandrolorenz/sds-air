# Melhores Práticas: Design para Código

## Introdução

Este guia apresenta as melhores práticas para transformar designs do Figma em código de produção de alta qualidade. Seguindo estas diretrizes, você garantirá uma transição mais eficiente do design para o desenvolvimento, mantendo a fidelidade visual e a qualidade do código.

---

## 1. Estruture Arquivos do Figma para Melhor Geração de Código

### Organização de Componentes
- **Use componentes** para elementos repetidos (botões, cards, inputs, itens de navegação)
- **Vincule componentes ao código real** usando Code Connect
- **Use variáveis do Figma** para design tokens (espaçamento, cor, raio, tipografia)

### Nomenclatura e Estrutura
- **Use nomes claros e semânticos** para camadas e componentes
- **Use auto layout** para designs responsivos
- **Use anotações** para transmitir a intenção do design
- **Use recursos de desenvolvimento** para documentação técnica

---

## 2. Escreva Prompts Eficazes

### Especificidade é Fundamental
- **Seja específico** sobre framework ou sistema de estilização
- **Especifique convenções da base de código** (estrutura de arquivos, nomenclatura, layout)
- **Defina caminhos de arquivo corretos**
- **Especifique** se deve adicionar/modificar arquivos existentes ou criar novos

### Detalhes Técnicos
- **Especifique sistemas de layout** (flexbox, grid, absolute)
- **Trate prompts como se estivesse orientando um colega de equipe**
- Seja claro, direto e forneça contexto suficiente

---

## 3. Acione Ferramentas Específicas

### Ferramentas Disponíveis

O Figma MCP Server oferece **13 ferramentas especializadas** para diferentes aspectos do fluxo de trabalho design-to-code. Embora as duas ferramentas mais comumente usadas sejam destacadas abaixo, a lista completa está disponível para casos de uso avançados:

#### Ferramentas Principais (Mais Usadas)
- **`get_design_context`** - Fornece representação estruturada em React + Tailwind
- **`get_variable_defs`** - Extrai variáveis e estilos (cor, espaçamento, tipografia)

#### Lista Completa de Ferramentas
1. **`generate_figma_design`** (Apenas remoto) - Gera camadas de design a partir de interfaces
2. **`get_design_context`** - Obtém o contexto de design para uma camada ou seleção (React + Tailwind)
3. **`get_variable_defs`** - Retorna as variáveis e estilos usados em uma seleção do Figma
4. **`get_code_connect_map`** - Recupera o mapeamento entre IDs de nós do Figma e componentes de código
5. **`add_code_connect_map`** - Adiciona um mapeamento entre um ID de nó do Figma e seu componente de código correspondente
6. **`get_screenshot`** - Captura uma screenshot da seleção para preservar a fidelidade do layout
7. **`create_rules_file`** - Cria um arquivo de regras para fornecer contexto aos agentes
8. **`get_metadata`** - Retorna uma representação XML esparsa da seleção com propriedades básicas
9. **`get_figjam`** - Converte diagramas FigJam para formato XML
10. **`generate_diagram`** - Gera um diagrama FigJam a partir de sintaxe Mermaid
11. **`whoami`** (Apenas remoto) - Retorna a identidade do usuário autenticado no Figma
12. **`get_code_connect_suggestions`** - Detecta e sugere mapeamentos de componentes Figma para código
13. **`send_code_connect_mappings`** - Confirma os mapeamentos do Code Connect

### Uso Eficaz
- **Seja explícito** sobre qual ferramenta usar nos prompts
- Entenda o propósito de cada ferramenta para obter melhores resultados
- Combine ferramentas quando necessário para contexto completo

---

## 4. Adicione Regras Customizadas

### Definições de Projeto
- **Defina quais primitivos de layout usar** (componentes base, sistemas de grid)
- **Especifique onde os arquivos de componentes devem ficar**
- **Defina convenções de nomenclatura de componentes**
- **Especifique o que nunca deve ser hardcoded**

### Princípios de Qualidade
- **Sempre use componentes do design system** quando possível
- **Priorize fidelidade ao Figma** - mantenha consistência visual
- **Evite valores hardcoded** - use design tokens
- **Siga requisitos de acessibilidade** (WCAG, ARIA)
- **Adicione documentação de componentes** para facilitar manutenção

---

## 5. Evite Frames Grandes

### Estratégia de Seleção
- **Gere código para seções menores** ou componentes individuais
- **Reduza o tamanho da seleção** se as ferramentas estiverem lentas ou travadas
- **Mantenha o contexto gerenciável** para melhores resultados

### Benefícios
- Geração de código mais rápida e precisa
- Mais fácil de revisar e ajustar
- Melhor performance das ferramentas de IA
- Código mais modular e reutilizável

---

## Conclusão

Seguir estas melhores práticas garantirá uma transição suave do design para o código, resultando em:

- ✅ **Código de alta qualidade** e manutenível
- ✅ **Fidelidade visual** ao design original
- ✅ **Processo mais eficiente** de desenvolvimento
- ✅ **Melhor colaboração** entre designers e desenvolvedores
- ✅ **Componentes reutilizáveis** e escaláveis

Lembre-se: a qualidade da geração de código depende diretamente da qualidade da organização do design e da clareza das instruções fornecidas.

---

*Baseado na documentação oficial do Figma sobre melhores práticas de design-to-code*