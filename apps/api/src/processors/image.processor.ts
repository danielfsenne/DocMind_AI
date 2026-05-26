import Tesseract from 'tesseract.js'

export async function extractTextFromImage(buffer: Buffer): Promise<string> {
  const result = await Tesseract.recognize(buffer, 'por+eng', {
    logger: () => {},
  })

  return result.data.text
    .replace(/\s{3,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
