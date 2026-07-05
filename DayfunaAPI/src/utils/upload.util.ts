import axios from 'axios'
import { config } from '../config/env'

export async function uploadToImageBB(fileBuffer: Buffer, fileName: string): Promise<string> {
  const base64 = fileBuffer.toString('base64')
  const formData = new URLSearchParams()
  formData.append('image', base64)
  formData.append('name', fileName)

  const response = await axios.post(
    `https://api.imgbb.com/1/upload?key=${config.imagebb.apiKey}`,
    formData.toString(),
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  )

  if (!response.data.success) throw new Error('Image upload failed')
  return response.data.data.url as string
}
