#!/usr/bin/env python3
"""
n8n 工作流自動導入和設置腳本
"""

import requests
import json
import time
from requests.auth import HTTPBasicAuth

class N8nManager:
    def __init__(self, base_url="http://localhost:5679", username="admin", password="password123"):
        self.base_url = base_url
        self.auth = HTTPBasicAuth(username, password)
        self.session = requests.Session()
        self.session.auth = self.auth
    
    def check_n8n_status(self):
        """檢查 n8n 是否正常運行"""
        try:
            response = self.session.get(f"{self.base_url}/api/v1/workflows")
            print(f"✅ n8n 狀態: {response.status_code}")
            return response.status_code == 200
        except Exception as e:
            print(f"❌ n8n 連接失敗: {e}")
            return False
    
    def list_workflows(self):
        """列出所有工作流"""
        try:
            response = self.session.get(f"{self.base_url}/api/v1/workflows")
            if response.status_code == 200:
                workflows = response.json()
                print(f"📋 找到 {len(workflows)} 個工作流:")
                for wf in workflows:
                    status = "🟢 活躍" if wf.get('active', False) else "🔴 非活躍"
                    print(f"  - {wf['name']} (ID: {wf['id']}) {status}")
                return workflows
            else:
                print(f"❌ 無法獲取工作流列表: {response.status_code}")
                return []
        except Exception as e:
            print(f"❌ 錯誤: {e}")
            return []
    
    def create_workflow(self, workflow_data):
        """創建新工作流"""
        try:
            response = self.session.post(
                f"{self.base_url}/api/v1/workflows",
                json=workflow_data
            )
            if response.status_code == 200:
                workflow = response.json()
                print(f"✅ 工作流創建成功: {workflow['name']} (ID: {workflow['id']})")
                return workflow
            else:
                print(f"❌ 工作流創建失敗: {response.status_code}")
                print(f"錯誤信息: {response.text}")
                return None
        except Exception as e:
            print(f"❌ 創建工作流錯誤: {e}")
            return None
    
    def activate_workflow(self, workflow_id):
        """激活工作流"""
        try:
            response = self.session.patch(
                f"{self.base_url}/api/v1/workflows/{workflow_id}",
                json={"active": True}
            )
            if response.status_code == 200:
                print(f"✅ 工作流 {workflow_id} 已激活")
                return True
            else:
                print(f"❌ 激活工作流失敗: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ 激活工作流錯誤: {e}")
            return False
    
    def setup_english_learning_bot(self):
        """設置英文學習 Bot 工作流"""
        print("🚀 開始設置英文學習 LINE Bot...")
        
        # 檢查 n8n 狀態
        if not self.check_n8n_status():
            print("❌ n8n 不可用，請確認服務正在運行")
            return False
        
        # 列出現有工作流
        workflows = self.list_workflows()
        
        # 檢查是否已存在英文學習 Bot
        existing_bot = None
        for wf in workflows:
            if "English Learning" in wf['name']:
                existing_bot = wf
                break
        
        if existing_bot:
            print(f"📋 找到現有的英文學習 Bot: {existing_bot['name']}")
            if not existing_bot.get('active', False):
                print("🔄 激活現有工作流...")
                return self.activate_workflow(existing_bot['id'])
            else:
                print("✅ 工作流已經是活躍狀態")
                return True
        
        # 讀取工作流 JSON 文件
        try:
            with open('/Users/jason_chang/Desktop/coding/summer_project/pracitce_final_project/n8n-workflows/English_Learning_Bot.json', 'r', encoding='utf-8') as f:
                workflow_data = json.load(f)
            
            print("📄 工作流 JSON 文件讀取成功")
            
            # 創建工作流
            new_workflow = self.create_workflow(workflow_data)
            if new_workflow:
                # 激活工作流
                return self.activate_workflow(new_workflow['id'])
            
        except FileNotFoundError:
            print("❌ 找不到工作流 JSON 文件")
        except json.JSONDecodeError:
            print("❌ 工作流 JSON 文件格式錯誤")
        except Exception as e:
            print(f"❌ 讀取工作流文件錯誤: {e}")
        
        return False

def main():
    print("🤖 n8n 英文學習 Bot 自動設置工具")
    print("=" * 50)
    
    manager = N8nManager()
    success = manager.setup_english_learning_bot()
    
    if success:
        print("\n🎉 設置完成！")
        print("\n📋 下一步操作：")
        print("1. 前往 LINE Developers Console 創建 Messaging API Channel")
        print("2. 獲取 Channel Access Token")
        print("3. 在 n8n 工作流中配置 token")
        print("4. 設置 Webhook URL: https://4eaa9cda8823.ngrok-free.app/webhook/line-bot")
        print("\n🧪 測試 webhook:")
        print("python test_line_webhook.py")
    else:
        print("\n❌ 設置失敗，請手動導入工作流：")
        print("1. 開啟 http://localhost:5679")
        print("2. 登入 (admin/password123)")
        print("3. 導入 English_Learning_Bot.json")
        print("4. 激活工作流")

if __name__ == "__main__":
    main()
