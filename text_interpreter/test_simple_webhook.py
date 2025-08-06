#!/usr/bin/env python3
"""
測試簡單 webhook 功能
"""

import requests
import json

def test_simple_webhook():
    """測試簡單的 webhook 端點"""
    test_data = {
        "message": "Hello from test",
        "timestamp": "2025-07-30T08:40:00Z"
    }
    
    # 測試本地 webhook
    local_url = "http://localhost:5679/webhook/test-webhook"
    print(f"🧪 測試本地 webhook: {local_url}")
    
    try:
        response = requests.post(local_url, json=test_data, timeout=10)
        print(f"✅ 狀態碼: {response.status_code}")
        print(f"📝 回應: {response.text}")
        
        if response.status_code == 200:
            print("🎉 本地 webhook 測試成功！")
            return True
        else:
            print("❌ 本地 webhook 測試失敗")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ 連接錯誤: {e}")
        return False

def test_ngrok_webhook():
    """測試透過 ngrok 的 webhook"""
    test_data = {
        "message": "Hello from ngrok test",
        "timestamp": "2025-07-30T08:40:00Z"
    }
    
    # 測試 ngrok webhook
    ngrok_url = "https://4eaa9cda8823.ngrok-free.app/webhook/test-webhook"
    print(f"🌐 測試 ngrok webhook: {ngrok_url}")
    
    try:
        response = requests.post(ngrok_url, json=test_data, timeout=10)
        print(f"✅ 狀態碼: {response.status_code}")
        print(f"📝 回應: {response.text}")
        
        if response.status_code == 200:
            print("🎉 ngrok webhook 測試成功！")
            return True
        else:
            print("❌ ngrok webhook 測試失敗")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ 連接錯誤: {e}")
        return False

if __name__ == "__main__":
    print("🔧 簡單 Webhook 測試")
    print("=" * 40)
    
    print("📋 請先在 n8n 中導入並激活 Simple_Test_Webhook.json")
    print("然後運行這個測試\n")
    
    # 測試本地
    local_success = test_simple_webhook()
    
    print("\n" + "-" * 40 + "\n")
    
    # 測試 ngrok
    ngrok_success = test_ngrok_webhook()
    
    if local_success and ngrok_success:
        print("\n🎉 所有測試通過！可以繼續設置完整的 LINE Bot")
    else:
        print("\n❌ 測試失敗，請檢查 n8n 工作流配置")
