# Pedro Reoli | Portfólio de engenharia

Portfólio em português e inglês com React, TypeScript e Vite 8. O retrato fica estático enquanto a seção de projetos sobe sobre a abertura. O efeito respeita a preferência de movimento reduzido. A vitrine acompanha a rolagem quando o painel cabe na tela. No celular, a rolagem vertical é nativa. As setas e o gesto horizontal percorrem os itens de cada seção.

## Edição local

Use Node.js 22.12 ou superior e instale as dependências com `npm ci --include=dev`.

1. Execute `npm run editar` e abra [a central local](http://127.0.0.1:5188/editar).
2. Escolha a seção. Abra os grupos de campos para editar os textos e traduções.
3. Clique em **Validar e visualizar**. Confira a página em PT e EN e alterne entre celular, tablet e desktop. O rascunho fica em memória. Use uma janela do editor por vez.
4. Clique em **Salvar no projeto** para gravar os arquivos. Revise o diff e execute as verificações antes de enviar para a branch principal.

A central só funciona em localhost. O build público não inclui o servidor de edição. O deploy da Vercel acompanha a branch main.

### Adicionar um projeto

1. Em **Projetos**, escolha **Novo projeto** para criar uma ficha no catálogo ou **Novo destaque** para incluí-la também na home com galeria e estudo de caso.
2. Defina um ID permanente, como `meu-projeto`. Use letras minúsculas sem acentos, números e hífens. O build cria as rotas `/projetos/meu-projeto` e `/en/projetos/meu-projeto` e atualiza o sitemap.
3. Preencha nome, título, resumo, problema, contribuição e tecnologias. Separe tecnologias com ` · ` e etapas do fluxo com ` → `. Escolha pelo menos um filtro. Para criar outro, use **Filtros dos projetos → Novo filtro**.
4. Em um destaque, adicione a capa em **Imagens** e descreva cada captura nos dois idiomas. Preencha **Estudo de caso** no fim da ficha, incluindo pelo menos uma decisão e um componente de arquitetura. Indicadores são opcionais. O build gera a imagem de compartilhamento a partir da capa.
5. Inclua apenas links públicos HTTPS e capturas sem dados pessoais. O primeiro link é a ação principal. Os cinco produtos privados têm destinos restritos em [validate.mjs](scripts/projects/validate.mjs).
6. Ordene com **Subir** e **Descer**. Valide, confira os dois idiomas e salve. **Descartar novo projeto** remove apenas uma ficha ainda não salva.

### Onde editar textos e imagens

| Seção do editor | Fonte |
| --- | --- |
| Início, página de projetos, filtros, currículo e Como desenvolvo | [interfaceContent.json](content/interfaceContent.json) |
| Exemplo do Propose em Como desenvolvo | [proposalFlow.json](content/proposalFlow.json), uma etapa por camada |
| Projetos, links e imagens | [projectShowcase.json](content/projectShowcase.json), na ordem de apresentação |
| Estudos de caso, diagramas e indicadores | [projectCases.json](content/projectCases.json), por ID |
| Botões e títulos compartilhados dos projetos | [projectCopy.json](content/projectCopy.json) |
| Botões e datas do site | [labels.json](content/labels.json) |

O editor converte PNG, JPEG e WebP para WebP. A galeria usa a imagem original quando não há miniatura. Para incluir versões otimizadas manualmente, use `thumbnail` e `variants` na imagem, com um par `src` e `width` por largura, incluindo o arquivo original. Ao substituir uma imagem no editor, as referências às versões antigas são removidas. Os campos opcionais `logo` e `phone` do projeto aceitam caminhos locais a partir de `public/`, como `/images/marca.svg`.

As seções **Projetos** e **Estudos de caso** editam o mesmo rascunho. A seleção do currículo é independente. Ao trocar um PDF, confira o resumo HTML e as datas nos dois idiomas. Para alterar os valores iniciais das fichas, edite [model.mjs](scripts/projects/model.mjs). Os contratos de leitura ficam em [projects.ts](src/data/projects.ts) e [projectCases.ts](src/data/projectCases.ts).

## Desenvolvimento e qualidade

Use `npm run dev` para desenvolvimento. O build valida o conteúdo e gera as páginas em português e inglês, inclusive os cases, o HTML de erro, as capas de compartilhamento e o sitemap em dist. Confira o resultado com `npm run preview`.

```sh
npm run lint
npm run check:content
npm test
npm run build
npm run check:static
npm run check:visual
npm run check:performance
```

Para as verificações visuais, instale Chromium com `npx playwright-core install chromium` ou defina CHROME_PATH com o caminho do executável. O teste usa o build local e salva capturas em `output/visual`. Confira o enquadramento e teste os gestos em aparelhos reais antes de mudanças grandes.

O teste de desempenho usa Chrome e Lighthouse 12.8.2 na home publicada. Rode após o deploy. Os três relatórios ficam em `output/lighthouse`. As metas de mediana mobile são desempenho de pelo menos 95, acessibilidade 100 e LCP de até 2,5 s. A carga da máquina influencia a medição.
