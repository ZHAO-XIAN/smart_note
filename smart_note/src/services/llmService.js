import backendApi from './axiosInstance'


class ChatService {
  async getModelConfig() {
    const res = await backendApi.get('/chat/model_config')
    return res.data
  }

  async switchModel(data) {
    const res = await backendApi.post('/chat/switch_model', data)
    return res.data
  }

  async generateWordInfo(data) {
    const res = await backendApi.post('/chat', data)
    return res.data
  }
}

export default new ChatService()
