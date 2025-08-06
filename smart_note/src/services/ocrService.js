import backendApi from './axiosInstance'

class OCRService {
  async extractWords(file) {
    const formData = new FormData()
    formData.append('file', file)

    const res = await backendApi.post('/ocr', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    })

    return res.data
  }
}

export default new OCRService()