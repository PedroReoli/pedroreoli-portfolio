# Pedro Reoli | Portfólio de engenharia

Portfólio em português e inglês com React, TypeScript e Vite 8. A abertura usa um monograma em SVG com animação carregada sob demanda. A vitrine acompanha a rolagem quando o painel cabe na tela. No celular, a rolagem vertical é nativa. As setas e o gesto horizontal percorrem os itens de cada seção.

## Edição local

Use Node.js 22.12 ou superior e instale as dependências com `npm ci --include=dev`.

1. Execute `npm run editar` e abra [a central local](http://127.0.0.1:5188/editar).
2. Escolha a seção. Abra os grupos de campos para editar os textos e traduções.
3. Clique em **Validar e visualizar**. Confira a página em PT e EN e alterne entre celular, tablet e desktop. O rascunho fica em memória. Use uma janela do editor por vez.
4. Clique em **Salvar no projeto** para gravar os arquivos. Revise o diff e execute as verificações antes de enviar para a branch principal.

A central só funciona em localhost. O build público não inclui o servidor de edição. O deploy da Vercel acompanha a branch main.

### Conteúdo

- **Projetos** alimenta a home, a página de projetos e os dados estruturados. Para criar um case, informe um ID estável, as traduções, o foco e o fluxo com etapas separadas por ` → `. Adicione links e imagens quando houver permissão. O campo `kind` identifica os cinco destaques. As setas do editor alteram a ordem. Os demais projetos também ganham páginas em `/projetos/{id}` e `/en/projetos/{id}`. Use só links públicos permitidos em [content.mjs](scripts/content.mjs) e capturas sem dados pessoais.
- **Estudos de caso** controla os textos, indicadores e componentes dos diagramas dos cinco produtos principais. Confira a versão de referência ao atualizar os indicadores. O menu de prévia permite abrir cada projeto. Vídeos e legendas vêm das páginas oficiais do Propose e Agentown após interação.
- **Demonstração Autocom3** controla a demonstração da Autocom3. Imagens enviadas são convertidas em WebP. Revise o texto alternativo nos dois idiomas.
- **Currículo** permite trocar os PDFs PT e EN. Atualize as datas e o resumo HTML na mesma edição. Confira manualmente a paridade dos documentos e os contatos públicos.
- **Trajetória**, **Tecnologias**, **Mídia e publicações**, **Site e contatos** e **Botões e datas** editam os demais JSONs de conteúdo. Preserve as chaves técnicas e os identificadores.

## Desenvolvimento e qualidade

Use `npm run dev` para desenvolvimento. O build valida o conteúdo e gera as páginas em português e inglês, inclusive os cases, o HTML de erro, as capas de compartilhamento e o sitemap em dist. Confira o resultado com `npm run preview`.

```sh
npm run lint
npm test
npm run build
npm run check:static
npm run check:visual
npm run check:performance
```

Para as verificações visuais, instale Chromium com `npx playwright-core install chromium` ou defina CHROME_PATH com o caminho do executável. O teste usa o build local e salva capturas em `output/visual`. Confira o enquadramento e teste os gestos em aparelhos reais antes de mudanças grandes.

O teste de desempenho usa Chrome e Lighthouse 12.8.2 na home publicada. Rode após o deploy. Os três relatórios ficam em `output/lighthouse`. As metas de mediana mobile são desempenho de pelo menos 95, acessibilidade 100 e LCP de até 2,5 s. A carga da máquina influencia a medição.
