#!/usr/bin/env python3
"""
測試 LINE Bot webhook 的最終驗證
"""

import requests
import json

def test_line_webhook_final():
    """最終測試 LINE webhook"""
    
    # 標準 LINE webhook 格式
    line_payload = {
        "destination": "test-destination",
        "events": [
            {
                "type": "message",
                "mode": "active",
                "timestamp": 1627844191342,
                "source": {
                    "type": "user",
                    "userId": "test-user-id"
                },
                "webhookEventId": "test-webhook-event-id",
                "deliveryContext": {
                    "isRedelivery": False
                },
                "message": {
                    "id": "test-message-id",
                    "type": "text",
                    "text": "Hello"
                },
                "replyToken": "test-reply-token"
            }
        ]
    }
    
    # 測試端點列表
    endpoints = [
        ("本地 n8n", "http://localhost:5679/webhook/line-bot"),
        ("ngrok 隧道", "https://4eaa9cda8823.ngrok-free.app/webhook/line-bot")
    ]
    
    print("🧪 LINE Bot Webhook 最終測試")
    print("=" * 50)
    
    for name, url in endpoints:
        print(f"\n📡 測試 {name}: {url}")
        
        try:
            response = requests.post(
                url,
                json=line_payload,
                headers={
                    'Content-Type': 'application/json',
                    'X-Line-Signature': 'test-signature'
                },
                timeout=10
            )
            
            print(f"   ✅ 狀態碼: {response.status_code}")
            
            if response.status_code == 200:
                print(f"   🎉 成功! 回應: {response.text}")
            else:
                print(f"   ❌ 失敗: {response.text[:100]}...")
                
        except requests.exceptions.RequestException as e:
            print(f"   ❌ 連接錯誤: {e}")
    
    print("\n" + "=" * 50)
    print("\n📋 LINE Bot 設置檢查清單:")
    print("✅ n8n 基本 webhook 正常工作")
    print("🔄 需要創建並激活 line-bot 工作流")
    print("🔄 確認 ngrok 隧道指向 n8n")
    print("🔄 在 LINE Developers Console 中設置正確的 webhook URL")

if __name__ == "__main__":
    test_line_webhook_final()
