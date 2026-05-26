import OpenAI from 'openai'
import { env } from '../config/index.js'

let client: OpenAI | null = null

function getClient(): OpenAI {
  if (!client) client = new OpenAI({ apiKey: env.OPENAI_API_KEY })
  return client
}

const MODEL = 'gpt-4o'

export async function generateText(
  systemPrompt: string,
  userMessage: string,
  maxTokens = 2048,
): Promise<string> {
  const res = await getClient().chat.completions.create({
    model: MODEL,
    max_tokens: maxTokens,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
  })

  return res.choices[0]?.message?.content ?? ''
}

export async function* streamChat(
  systemPrompt: string,
  userMessage: string,
): AsyncGenerator<string> {
  const stream = await getClient().chat.completions.create({
    model: MODEL,
    max_tokens: 2048,
    stream: true,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
  })

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content
    if (delta) yield delta
  }
}

export const SYSTEM_PROMPTS = {
  chat: (context: string) => `Você é um assistente especializado em análise de documentos.
Responda APENAS com base no contexto abaixo. Se a informação não estiver no contexto, diga isso claramente.
Responda em português do Brasil de forma clara e direta.

CONTEXTO DO DOCUMENTO:
${context}`,

  classification: `Você classifica documentos. Analise o texto e retorne um JSON com:
{"docType": "<tipo>", "confidence": <0.0-1.0>}
Tipos possíveis: "contrato", "nota_fiscal", "recibo", "rg", "cpf", "cnpj", "certidao", "procuracao", "escritura", "laudo", "relatorio", "outro"
Retorne APENAS o JSON, sem mais texto.`,

  extraction: `Você extrai entidades de documentos brasileiros. Analise o texto e retorne um JSON com:
{"entities": [{"type": "<tipo>", "value": "<valor>", "confidence": <0.0-1.0>}]}
Tipos: "CPF", "CNPJ", "DATE", "VALUE", "NAME", "CLAUSE", "PHONE", "ADDRESS", "EMAIL"
CPF formato: 000.000.000-00, CNPJ: 00.000.000/0000-00, VALUE: valores monetários.
Retorne APENAS o JSON, sem mais texto.`,

  summaryJuridico: `Você é um especialista jurídico. Faça um resumo jurídico do documento em português, incluindo:
- Partes envolvidas
- Objeto do contrato/documento
- Principais cláusulas e obrigações
- Prazos e datas relevantes
- Penalidades e multas
- Riscos identificados
Seja objetivo e use linguagem técnica jurídica.`,

  summaryFinanceiro: `Você é um especialista financeiro. Faça um resumo financeiro do documento em português, incluindo:
- Valores envolvidos
- Condições de pagamento
- Índices e reajustes
- Garantias financeiras
- Obrigações fiscais
Seja objetivo e use linguagem financeira clara.`,

  summarySimples: `Faça um resumo simples e fácil de entender deste documento em português.
Use linguagem simples, sem termos técnicos. O resumo deve ser:
- Curto (máximo 5 parágrafos)
- Fácil de entender para qualquer pessoa
- Destacar os pontos mais importantes`,
}
