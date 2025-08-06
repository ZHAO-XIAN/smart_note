from config import ModelConfig
import google.generativeai as genai
from groq import Groq

def init_model():
    if ModelConfig.PROVIDER == "gemini":
        genai.configure(api_key=ModelConfig.GEMINI_API_KEY)
        return genai
    elif ModelConfig.PROVIDER == "openai":
        import openai
        return openai.OpenAI(api_key=ModelConfig.OPENAI_API_KEY)
    elif ModelConfig.PROVIDER == "claude":
        import anthropic
        return anthropic.Anthropic(api_key=ModelConfig.CLAUDE_API_KEY)
    elif ModelConfig.PROVIDER == "groq":
        try:
            # 嘗試不同的初始化方式來解決兼容性問題
            return Groq(
                api_key=ModelConfig.GROQ_API_KEY,
                timeout=30.0
            )
        except Exception as e:
            print(f"❌ Groq 初始化失敗: {e}")
            print("🔄 切換到 Gemini 作為備選方案")
            # 如果 groq 初始化失敗，切換到 gemini
            genai.configure(api_key=ModelConfig.GEMINI_API_KEY)
            return genai
    else:
        raise ValueError(f"不支援的模型: {ModelConfig.PROVIDER}")

model = init_model()

def generate_response(content: str):
    # 檢查實際使用的模型類型
    if ModelConfig.PROVIDER == "gemini" or isinstance(model, type(genai)):
        model_instance = genai.GenerativeModel(ModelConfig.GEMINI_CHAT_MODEL)
        response = model_instance.generate_content(content)
        return response.text
    elif ModelConfig.PROVIDER == "openai":
        response = model.chat.completions.create(
            model=ModelConfig.OPENAI_CHAT_MODEL,
            messages=[{"role": "user", "content": content}]
        )
        return response.choices[0].message.content
    elif ModelConfig.PROVIDER == "claude":
        response = model.messages.create(
            model=ModelConfig.CLAUDE_CHAT_MODEL,
            max_tokens=1000,
            messages=[{"role": "user", "content": content}]
        )
        return response.choices[0].text
    elif ModelConfig.PROVIDER == "groq":
        try:
            response = model.chat.completions.create(
                model=ModelConfig.GROQ_CHAT_MODEL,
                messages=[{"role": "user", "content": content}],
                temperature=0.2
            )
            return response.choices[0].message.content
        except Exception as e:
            print(f"❌ Groq 請求失敗: {e}")
            print("🔄 使用 Gemini 作為備選方案")
            # 如果 groq 請求失敗，使用 gemini
            model_instance = genai.GenerativeModel(ModelConfig.GEMINI_CHAT_MODEL)
            response = model_instance.generate_content(content)
            return response.text
