#!/usr/bin/env python3
"""
LINE Bot Webhook 測試腳本
用於測試 n8n 工作流是否正確接收 LINE webhook 事件
"""

import requests
import json
from datetime import datetime

# 測試用的 LINE 事件數據
test_line_event = {
    "destination": "xxxxxxxxxx",
    "events": [
        {
            "type": "message",
            "mode": "active",
            "timestamp": int(datetime.now().timestamp() * 1000),
            "source": {
                "type": "user",
                "userId": "TEST_USER_ID"
            },
            "webhookEventId": "01FZ74A0TDDPYRVKNK77XKC3ZR",
            "deliveryContext": {
                "isRedelivery": False
            },
            "message": {
                "id": "444573844083572737",
                "type": "text",
                "quoteToken": "0ZoKi6t8gFj3aCWvJHXUdYvZDYMFJ9F6kJ5nF-Aaf5BUF4MBAkT5eNa7D3TMAFjB_pCvOmtEJc2K5aP6MdQrA",
                "text": "hello"
            },
            "replyToken": "0f3779fcdcd4da9698904728c38bbdddfdefabfe2d0eaa7b92c2e6e2dc5be5a8"
        }
    ]
}

def test_webhook(webhook_url):
    """測試 webhook 端點"""
    print(f"🧪 測試 Webhook: {webhook_url}")
    
    headers = {
        'Content-Type': 'application/json',
        'X-Line-Signature': 'test-signature'  # 在實際使用中需要正確的簽名
    }
    
    try:
        response = requests.post(
            webhook_url,
            json=test_line_event,
            headers=headers,
            timeout=10
        )
        
        print(f"✅ 狀態碼: {response.status_code}")
        print(f"📝 回應: {response.text}")
        
        if response.status_code == 200:
            print("🎉 Webhook 測試成功！")
        else:
            print("❌ Webhook 測試失敗")
            
    except requests.exceptions.RequestException as e:
        print(f"❌ 連接錯誤: {e}")

def test_ngrok_tunnel():
    """測試 ngrok 隧道"""
    ngrok_url = "https://4eaa9cda8823.ngrok-free.app"
    print(f"🌐 測試 ngrok 隧道: {ngrok_url}")
    
    try:
        response = requests.get(ngrok_url, timeout=5)
        print(f"✅ ngrok 隧道狀態: {response.status_code}")
        if response.status_code == 200:
            print("🎉 ngrok 隧道正常運行！")
    except requests.exceptions.RequestException as e:
        print(f"❌ ngrok 隧道錯誤: {e}")

if __name__ == "__main__":
    print("🚀 LINE Bot Webhook 測試開始")
    print("=" * 50)
    
    # 測試本地 n8n webhook
    local_webhook = "http://localhost:5679/webhook/line-bot"
    test_webhook(local_webhook)
    
    print("\n" + "-" * 50 + "\n")
    
    # 測試 ngrok 隧道
    test_ngrok_tunnel()
    
    print("\n" + "-" * 50 + "\n")
    
    # 測試通過 ngrok 的 webhook
    ngrok_webhook = "https://4eaa9cda8823.ngrok-free.app/webhook/line-bot"
    test_webhook(ngrok_webhook)
    
    print("\n🔧 如果測試失敗，請確認：")
    print("1. n8n 工作流已激活")
    print("2. webhook 節點配置正確")
    print("3. ngrok 隧道正常運行")
    print("4. LINE Channel Access Token 已配置")
