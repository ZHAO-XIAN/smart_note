#!/usr/bin/env python3
"""
LINE Bot Webhook 快速設置指南
"""

import requests
import json
import time

def check_webhook_status():
    """檢查各種 webhook 端點的狀態"""
    
    test_endpoints = [
        "http://localhost:5679/webhook/line-bot",
        "http://localhost:5679/webhook/test",
        "http://localhost:5679/webhook/test-webhook",
        "https://4eaa9cda8823.ngrok-free.app/webhook/line-bot"
    ]
    
    print("🔍 檢查 Webhook 端點狀態...")
    print("=" * 60)
    
    for endpoint in test_endpoints:
        print(f"\n📡 測試: {endpoint}")
        try:
            response = requests.post(
                endpoint,
                json={"test": "connection"},
                timeout=5
            )
            print(f"   ✅ 狀態碼: {response.status_code}")
            if response.status_code == 200:
                print(f"   🎉 成功! 回應: {response.text[:100]}...")
            else:
                print(f"   ❌ 失敗: {response.text[:100]}...")
        except requests.exceptions.RequestException as e:
            print(f"   ❌ 連接錯誤: {str(e)[:100]}...")

def create_line_test_message():
    """創建標準 LINE webhook 測試訊息"""
    return {
        "destination": "xxxxxxxxxx",
        "events": [
            {
                "type": "message",
                "mode": "active",
                "timestamp": int(time.time() * 1000),
                "source": {
                    "type": "user",
                    "userId": "U4af4980629..."
                },
                "webhookEventId": "01FZ74A0TDDPYRVKNK77XKC3ZR",
                "deliveryContext": {
                    "isRedelivery": False
                },
                "message": {
                    "id": "444573844083572737",
                    "type": "text",
                    "text": "Hello"
                },
                "replyToken": "0f3779fcdcd4da9698904728c38bbdddfdefabfe2d0eaa7b92c2e6e2dc5be5a8"
            }
        ]
    }

def test_line_webhook():
    """使用標準 LINE 格式測試 webhook"""
    
    line_message = create_line_test_message()
    
    # 測試本地端點
    local_endpoint = "http://localhost:5679/webhook/line-bot"
    print(f"\n🧪 測試 LINE 格式訊息: {local_endpoint}")
    
    try:
        response = requests.post(
            local_endpoint,
            json=line_message,
            headers={
                'Content-Type': 'application/json',
                'X-Line-Signature': 'test-signature'
            },
            timeout=10
        )
        
        print(f"✅ 狀態碼: {response.status_code}")
        print(f"📝 回應: {response.text}")
        
        if response.status_code == 200:
            print("🎉 LINE webhook 格式測試成功！")
            return True
        else:
            print("❌ LINE webhook 格式測試失敗")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ 連接錯誤: {e}")
        return False

def main():
    print("🤖 LINE Bot Webhook 診斷工具")
    print("=" * 50)
    
    print("\n📋 診斷檢查清單:")
    print("1. 檢查所有可能的 webhook 端點")
    print("2. 測試 LINE 訊息格式")
    print("3. 提供詳細的設置指導\n")
    
    # 檢查所有端點
    check_webhook_status()
    
    print("\n" + "=" * 60)
    
    # 測試 LINE 格式
    test_line_webhook()
    
    print("\n" + "=" * 60)
    print("\n🔧 如果所有測試都失敗 (404 錯誤)，請執行以下步驟:")
    print("\n1. 📱 開啟 n8n 管理界面:")
    print("   http://localhost:5679")
    print("   登入: admin / password123")
    
    print("\n2. 🔧 手動創建工作流:")
    print("   a) 點擊 'New' 創建新工作流")
    print("   b) 拖拽 'Webhook' 節點到畫布")
    print("   c) 設置 Webhook 節點:")
    print("      - HTTP Method: POST")
    print("      - Path: line-bot")
    print("      - Response Mode: Respond to Webhook")
    
    print("\n   d) 添加 'Respond to Webhook' 節點")
    print("   e) 連接兩個節點")
    print("   f) 在 Respond 節點中設置:")
    print("      - Respond With: JSON")
    print("      - Response Body: {\"success\": true}")
    
    print("\n3. ✅ 激活工作流:")
    print("   點擊右上角的 'Active' 開關 (這是關鍵步驟!)")
    
    print("\n4. 🧪 重新運行此測試:")
    print("   python test_webhook_diagnosis.py")
    
    print("\n5. 🌐 LINE 設置:")
    print("   Webhook URL: https://4eaa9cda8823.ngrok-free.app/webhook/line-bot")
    print("   必須確保返回 200 狀態碼")

if __name__ == "__main__":
    main()
