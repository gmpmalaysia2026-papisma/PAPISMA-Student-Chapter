// jsPDF besar; muatkan hanya apabila sijil dibuka.
import { loadImage } from './data'

export const certNo = async (cert) => (await import('./cert')).certNo(cert)
export async function certPdf(cert, settings) {
  const mod = await import('./cert')
  const signImage = settings.hasSign ? await loadImage('signature') : null
  return mod.certPdf(cert, { ...settings, signImage })
}
