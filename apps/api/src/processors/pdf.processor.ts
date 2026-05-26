import pdfParse from 'pdf-parse'

export interface PdfResult {
  text: string
  pageCount: number
}

export async function extractTextFromPdf(buffer: Buffer): Promise<PdfResult> {
  const data = await pdfParse(buffer)
  const text = data.text
    .replace(/\s{3,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  return { text, pageCount: data.numpages }
}
