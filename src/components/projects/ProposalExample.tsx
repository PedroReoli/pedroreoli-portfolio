import { useState } from 'react'
import { useLanguage } from '@/context/LanguageContext'

export function ProposalExample() {
  const { language } = useLanguage()
  const en = language === 'en'
  const flow = en ? [
    ['Brief', 'Create an e-commerce proposal for R$15,000 over 45 days. Include three packages and use my brand.'],
    ['AI agent', 'The agent identifies the scope, budget and timeline and structures three options for review.'],
    ['MCP', 'The agent requests the brand settings and calls the draft creation tool with the proposal sections.'],
    ['Propose API', 'The API checks the account permissions, validates the document and saves a private draft.'],
    ['Draft', 'Review the offer in the editor. Try changing the title below.'],
  ] : [
    ['Pedido', 'Crie uma proposta de e-commerce de R$ 15.000 para 45 dias. Inclua três opções de contratação e use a minha marca.'],
    ['Agente de IA', 'O agente identifica o escopo, o orçamento e o prazo e organiza três opções para revisão.'],
    ['MCP', 'O agente solicita a identidade visual e envia as seções para a ferramenta de criação de rascunhos.'],
    ['API Propose', 'A API confere as permissões da conta, valida o documento e salva um rascunho privado.'],
    ['Rascunho', 'A oferta está pronta para revisão no editor. Experimente editar o título abaixo.'],
  ]
  const [active, select] = useState(0)
  return <section className="study-example" data-reveal>
    <span className="study-label">{en ? 'Simulation · Fictional data' : 'Simulação · Dados fictícios'}</span>
    <h2>{en ? 'From a brief to an editable proposal' : 'Do pedido à proposta editável'}</h2>
    <div className="study-flow" role="group" aria-label={en ? 'Draft creation' : 'Criação do rascunho'}>
      {flow.map(([label], index) => <button key={index} aria-pressed={active === index}
        aria-controls="proposal-step" onClick={() => select(index)}>{index + 1}. {label}</button>)}
    </div>
    <div id="proposal-step" aria-live="polite">
      <p>{flow[active][1]}</p>
      <div hidden={active !== 4} className="study-draft">
        <input maxLength={80} key={language} aria-label={en ? 'Draft title' : 'Título do rascunho'}
          defaultValue={en ? 'Online store' : 'Loja virtual'} />
        <p>{en ? 'Essentials · Full · Custom' : 'Essencial · Completo · Sob medida'}</p>
        <strong>{en ? 'R$15,000 · 45 days' : 'R$ 15.000 · 45 dias'}</strong>
      </div>
    </div>
  </section>
}
