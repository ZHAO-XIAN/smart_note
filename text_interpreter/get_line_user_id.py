#!/usr/bin/env python3
"""
幫助獲取LINE用戶ID的測試腳本
"""

def test_get_user_id():
    """模擬LINE Bot收到訊息時的用戶ID獲取"""
    
    # 當用戶發送訊息給Bot時，LINE會發送類似這樣的webhook
    example_webhook = {
        "destination": "xxxxxxxxxx",
        "events": [
            {
                "type": "message",
                "mode": "active",
                "timestamp": 1627844191342,
                "source": {
                    "type": "user",
                    "userId": "U4af4980629..."  # 這就是用戶ID
                },
                "message": {
                    "id": "444573844083572737",
                    "type": "text",
                    "text": "取得我的ID"
                },
                "replyToken": "replyToken"
            }
        ]
    }
    
    print("📱 如何獲取您的LINE用戶ID:")
    print("=" * 40)
    print("1. 在n8n中導入並激活 LINE_Bot_Scheduled.json")
    print("2. 在LINE中添加您的Bot為好友")
    print("3. 發送訊息 '取得我的ID' 給Bot")
    print("4. Bot會回覆您的用戶ID")
    print("5. 將用戶ID複製到n8n工作流中")
    
    print("\n🔧 設置完成後測試:")
    print("- 發送 '測試定時' 確認功能")
    print("- 每2分鐘會收到自動訊息")

if __name__ == "__main__":
    test_get_user_id()
