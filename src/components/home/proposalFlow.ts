// Exemplo didático do salvamento de um rascunho no Propose.
export const proposalFlow = [
  {
    title: { pt: 'Criação da proposta', en: 'New proposal' },
    text: {
      pt: 'No editor, escolho o cliente, incluo os serviços e defino as condições comerciais.',
      en: 'In the editor, I select the client, list my services and set the terms.',
    },
    tech: 'Propose',
  },
  {
    title: { pt: 'Editor visual', en: 'Visual editor' },
    text: {
      pt: 'A interface organiza as páginas e os componentes em um documento e envia o rascunho para a API.',
      en: 'The interface organizes pages and components into a document and sends the draft to the API.',
    },
    tech: 'React',
  },
  {
    title: { pt: 'Entrada na API', en: 'API request' },
    text: {
      pt: 'A API identifica quem fez o pedido e valida o formato dos dados antes de aceitar a alteração.',
      en: 'The API identifies the caller and checks the data format before accepting the change.',
    },
    tech: 'NestJS',
  },
  {
    title: { pt: 'Regras de negócio', en: 'Business rules' },
    text: {
      pt: 'O servidor verifica se a conta pode editar o documento e se a operação está disponível no plano.',
      en: 'The server checks whether the account can edit the document and the plan allows this operation.',
    },
    tech: 'TypeScript',
  },
  {
    title: { pt: 'Gravação do rascunho', en: 'Draft storage' },
    text: {
      pt: 'O backend grava o documento e mantém o histórico para que eu possa recuperar uma versão anterior.',
      en: 'The backend saves the document and keeps a history so I can restore a previous version.',
    },
    tech: 'PostgreSQL',
  },
  {
    title: { pt: 'Confirmação no editor', en: 'Editor confirmation' },
    text: {
      pt: 'A resposta volta ao editor. Posso continuar a edição ou abrir a apresentação que o cliente vai receber.',
      en: 'The response reaches the editor. I can keep editing or preview the presentation my client will receive.',
    },
    tech: 'React',
  },
]
