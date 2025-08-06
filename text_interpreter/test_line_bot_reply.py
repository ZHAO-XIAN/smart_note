#!/usr/bin/env python3
"""
測試修改後的 LINE Bot 回覆功能
"""

import requests
import json

def test_line_bot_reply():
    """測試LINE Bot是否會回覆到聊天室"""
    
    # 模擬LINE發送的webhook數據
    test_message = {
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
                "message": {
                    "id": "test-message-id",
                    "type": "text",
                    "text": "Hello Bot!"
                },
                "replyToken": "test-reply-token"
            }
        ]
    }
    
    print("🤖 測試 LINE Bot 回覆功能")
    print("=" * 40)
    
    # 測試端點
    url = "https://4eaa9cda8823.ngrok-free.app/webhook/line-bot"
    
    try:
        response = requests.post(
            url,
            json=test_message,
            headers={
                'Content-Type': 'application/json',
                'X-Line-Signature': 'test-signature'
            },
            timeout=10
        )
        
        print(f"✅ 狀態碼: {response.status_code}")
        print(f"📝 回應: {response.text}")
        
        if response.status_code == 200:
            print("\n🎉 成功！Bot應該會:")
            print("1. 接收您的訊息")
            print("2. 發送回覆到聊天室")
            print("3. 回應 'OK' 給 LINE 平台")
        else:
            print("\n❌ 測試失敗，請檢查工作流配置")
            
    except requests.exceptions.RequestException as e:
        print(f"❌ 連接錯誤: {e}")

def show_setup_instructions():
    """顯示設置說明"""
    print("\n📋 完整設置步驟:")
    print("=" * 40)
    print("1. 在 n8n 中導入修改後的 LINE_Bot_Working.json")
    print("2. 設定 Channel Access Token:")
    print("   在 'Send Reply to User' 節點中替換")
    print("   Bearer 請替換為您的CHANNEL_ACCESS_TOKEN")
    print("3. 激活工作流")
    print("4. 在 LINE Developers Console 設定:")
    print("   Webhook URL: https://4eaa9cda8823.ngrok-free.app/webhook/line-bot")
    print("5. 測試: 發送任何訊息給您的 LINE Bot")
    print("6. Bot 會回覆: '✅ OK - 收到您的訊息：[您的訊息]'")

if __name__ == "__main__":
    test_line_bot_reply()
    show_setup_instructions()
