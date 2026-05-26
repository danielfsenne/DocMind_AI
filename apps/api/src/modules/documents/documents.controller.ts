import type { FastifyReply, FastifyRequest } from 'fastify'
import {
  createDocument,
  getUserDocuments,
  getDocumentById,
  deleteDocument,
} from './documents.service.js'

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/tiff',
]

export async function handleUpload(request: FastifyRequest, reply: FastifyReply) {
  const payload = request.user as { sub: string }
  const data = await request.file()

  if (!data) return reply.code(400).send({ error: 'Nenhum arquivo enviado' })
  if (!ALLOWED_MIME_TYPES.includes(data.mimetype)) {
    return reply.code(400).send({ error: 'Tipo de arquivo não suportado. Use PDF ou imagem.' })
  }

  const buffer = await data.toBuffer()
  const doc = await createDocument(payload.sub, data.filename, data.mimetype, buffer, buffer.length)

  reply.code(202).send({
    documentId: doc.id,
    filename: doc.filename,
    status: doc.status,
    message: 'Documento enviado e em processamento',
  })
}

export async function handleListDocuments(request: FastifyRequest, reply: FastifyReply) {
  const payload = request.user as { sub: string }
  const documents = await getUserDocuments(payload.sub)
  reply.send({ documents })
}

export async function handleGetDocument(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) {
  const payload = request.user as { sub: string }
  const doc = await getDocumentById(request.params.id, payload.sub)
  if (!doc) return reply.code(404).send({ error: 'Documento não encontrado' })
  reply.send({ document: doc })
}

export async function handleDeleteDocument(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) {
  const payload = request.user as { sub: string }
  const result = await deleteDocument(request.params.id, payload.sub)
  if (!result) return reply.code(404).send({ error: 'Documento não encontrado' })
  reply.send({ message: 'Documento removido com sucesso' })
}
