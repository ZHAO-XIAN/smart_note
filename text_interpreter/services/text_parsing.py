"""
AI 回應結構化解析模組
提供多重策略解析 AI 回應，提取翻譯、例句、同義詞等結構化信息
"""

import re
import json
from typing import Dict, List, Tuple, Optional
from datetime import datetime


def extract_structured_info(response_text: str) -> Dict:
    """
    從 AI 回應中提取結構化信息 (Phase 2 增強版)
    
    Args:
        response_text: AI 的原始回應文本
        
    Returns:
        包含結構化信息的字典
    """
    results = {
        "translation": None,
        "example_sentence": None, 
        "synonyms": [],
        "pronunciation": None,
        "original_response": response_text,
        "parsing_confidence": 0.0,
        "parsing_methods_used": [],
        "parsing_timestamp": datetime.now().isoformat(),
        # Phase 2 新增字段
        "enhanced_data": {
            "example_details": None,
            "synonym_analysis": None,
            "parsing_quality": {
                "translation_confidence": 0.0,
                "example_confidence": 0.0,
                "synonym_confidence": 0.0
            }
        }
    }
    
    # 多重解析策略
    translation, translation_confidence, methods_used = extract_translation_multi_strategy(response_text)
    results["translation"] = translation
    results["parsing_methods_used"].extend(methods_used)
    results["enhanced_data"]["parsing_quality"]["translation_confidence"] = translation_confidence
    
    # 增強版例句提取
    example_details = extract_example_sentence(response_text)
    if example_details:
        results["example_sentence"] = example_details.get("english")
        results["enhanced_data"]["example_details"] = example_details
        results["enhanced_data"]["parsing_quality"]["example_confidence"] = example_details.get("confidence", 0.0)
    
    # 增強版同義詞提取
    synonym_analysis = extract_synonyms(response_text)
    if synonym_analysis and synonym_analysis["synonyms"]:
        results["synonyms"] = synonym_analysis["synonyms"]  # 保持向後相容
        results["enhanced_data"]["synonym_analysis"] = synonym_analysis
        results["enhanced_data"]["parsing_quality"]["synonym_confidence"] = synonym_analysis.get("confidence", 0.0)
    
    # 計算整體解析信心度 (Phase 2 增強版)
    results["parsing_confidence"] = calculate_parsing_confidence_enhanced(results, translation_confidence)
    
    return results


def calculate_parsing_confidence_enhanced(results: Dict, translation_confidence: float) -> float:
    """
    Phase 2 增強版信心度計算
    """
    confidence = 0.0
    
    # 翻譯信心度 (權重 50%)
    if results["translation"] and is_valid_translation(results["translation"]):
        confidence += 0.5 * translation_confidence
    
    # 例句信心度 (權重 30%)
    example_confidence = results["enhanced_data"]["parsing_quality"].get("example_confidence", 0.0)
    confidence += 0.3 * example_confidence
    
    # 同義詞信心度 (權重 20%)
    synonym_confidence = results["enhanced_data"]["parsing_quality"].get("synonym_confidence", 0.0)
    confidence += 0.2 * synonym_confidence
    
    return min(confidence, 1.0)


def extract_translation_multi_strategy(response_text: str) -> Tuple[str, float, List[str]]:
    """
    使用多種策略提取翻譯
    
    Returns:
        (翻譯文本, 信心度, 使用的方法列表)
    """
    strategies = [
        ("markdown_bold", extract_translation_markdown_bold),
        ("numbered_list", extract_translation_numbered_list), 
        ("keyword_colon", extract_translation_keyword_colon),
        ("chinese_quotes", extract_translation_chinese_quotes),
        ("contextual", extract_translation_contextual),
        ("fallback", extract_translation_fallback)
    ]
    
    methods_used = []
    
    for strategy_name, strategy_func in strategies:
        try:
            translation, confidence = strategy_func(response_text)
            methods_used.append(strategy_name)
            
            if translation and confidence > 0.7:
                return translation, confidence, methods_used
                
        except Exception as e:
            print(f"解析策略 {strategy_name} 失敗: {e}")
            continue
    
    return "解析失敗", 0.1, methods_used


def extract_translation_markdown_bold(response_text: str) -> Tuple[Optional[str], float]:
    """
    策略 1: 解析 **中文翻譯**：內容 格式 - Enhanced with emoji support
    """
    patterns = [
        r'\*\*中文翻譯\*\*[：:]\s*([^。\n]+)',
        r'\*\*翻譯\*\*[：:]\s*([^。\n]+)',
        r'\*\*中文\*\*[：:]\s*([^。\n]+)',
        r'\*\*中文翻译\*\*[：:]\s*([^。\n]+)',  # 簡體中文
        # 新增：支持表情符號格式
        r'[💫🌟✨]\s*\*\*中文意思\*\*[：:]\s*([^。\n]+)',
        r'[💫🌟✨]\s*\*\*中文翻譯\*\*[：:]\s*([^。\n]+)',
        r'[💫🌟✨]\s*\*\*翻譯\*\*[：:]\s*([^。\n]+)',
        r'\*\*中文意思\*\*[：:]\s*([^。\n]+)',
    ]
    
    for pattern in patterns:
        match = re.search(pattern, response_text, re.IGNORECASE)
        if match:
            translation = clean_translation_text(match.group(1))
            if is_valid_translation(translation):
                return translation, 0.95
    
    return None, 0.0


def extract_translation_numbered_list(response_text: str) -> Tuple[Optional[str], float]:
    """
    策略 2: 解析 1. 中文翻譯：內容 或 ## 1. 中文翻譯 格式
    """
    patterns = [
        # ## 1. 中文翻譯 後接下一行內容 - 提取下一行
        r'##?\s*1\.\s*\*?\*?中文翻譯\*?\*?\s*\n\s*([^\n#]+)',
        r'##?\s*1\.\s*\*?\*?翻譯\*?\*?\s*\n\s*([^\n#]+)',
        # 1. 中文翻譯：內容
        r'1\.\s*\*?\*?中文翻譯\*?\*?[：:]\s*([^。\n]+)',
        r'1\.\s*\*?\*?翻譯\*?\*?[：:]\s*([^。\n]+)',
        # 1) 格式
        r'1\)\s*\*?\*?中文翻譯\*?\*?[：:]\s*([^。\n]+)',
        # 簡體中文版本
        r'##?\s*1\.\s*\*?\*?中文翻译\*?\*?\s*\n\s*([^\n#]+)',
        r'1\.\s*\*?\*?中文翻译\*?\*?[：:]\s*([^。\n]+)',
        # 特殊情況：翻譯在引號內
        r'中文翻譯是[「『]([^」』]+)[」』]',
        r'翻譯是[「『]([^」』]+)[」』]',
    ]
    
    for pattern in patterns:
        match = re.search(pattern, response_text, re.IGNORECASE)
        if match:
            translation = clean_translation_text(match.group(1))
            if is_valid_translation(translation):
                return translation, 0.9
    
    return None, 0.0


def extract_translation_keyword_colon(response_text: str) -> Tuple[Optional[str], float]:
    """
    策略 3: 解析 中文翻譯: 內容 格式
    """
    patterns = [
        r'中文翻譯[：:]\s*([^。\n]+)',
        r'翻譯[：:]\s*([^。\n]+)',
        r'中文[：:]\s*([^。\n]+)',
        r'意思[：:]\s*([^。\n]+)',
        r'釋義[：:]\s*([^。\n]+)',
        # 簡體中文
        r'中文翻译[：:]\s*([^。\n]+)',
    ]
    
    for pattern in patterns:
        match = re.search(pattern, response_text, re.IGNORECASE)
        if match:
            translation = clean_translation_text(match.group(1))
            if is_valid_translation(translation):
                return translation, 0.8
    
    return None, 0.0


def extract_translation_chinese_quotes(response_text: str) -> Tuple[Optional[str], float]:
    """
    策略 4: 解析 翻譯成中文可以是「內容」格式
    """
    patterns = [
        r'翻譯成?中文.{0,15}是?[「『]([^」』]+)[」』]',
        r'中文.{0,10}是?[「『]([^」』]+)[」』]',
        r'意思是?[「『]([^」』]+)[」』]',
        r'稱為[「『]([^」』]+)[」』]',
        # 引號內的翻譯
        r'[「『]([^」』]+)[」』].{0,10}(?:翻譯|意思)',
    ]
    
    for pattern in patterns:
        match = re.search(pattern, response_text, re.IGNORECASE)
        if match:
            translation = clean_translation_text(match.group(1))
            if is_valid_translation(translation):
                return translation, 0.85
    
    return None, 0.0


def extract_translation_contextual(response_text: str) -> Tuple[Optional[str], float]:
    """
    策略 5: 上下文解析，找到可能的中文翻譯
    """
    # 尋找中文字符群組，可能是翻譯
    chinese_chunks = re.findall(r'[\u4e00-\u9fff]+(?:[、，；的]+[\u4e00-\u9fff]+)*', response_text)
    
    for chunk in chinese_chunks:
        if is_valid_translation(chunk) and len(chunk) >= 2 and len(chunk) <= 20:
            # 檢查是否在合適的上下文中
            context_patterns = [
                rf'.{{0,20}}{re.escape(chunk)}.{{0,20}}(?:翻譯|意思|釋義)',
                rf'(?:翻譯|意思|釋義).{{0,20}}{re.escape(chunk)}.{{0,20}}',
            ]
            
            for pattern in context_patterns:
                if re.search(pattern, response_text, re.IGNORECASE):
                    return chunk, 0.7
    
    return None, 0.0


def extract_translation_fallback(response_text: str) -> Tuple[Optional[str], float]:
    """
    策略 6: 降級處理，提取第一個合理的中文片段
    """
    # 找到所有中文字符片段
    chinese_patterns = [
        r'[\u4e00-\u9fff]{2,}(?:[、，；的]*[\u4e00-\u9fff]+)*',
    ]
    
    for pattern in chinese_patterns:
        matches = re.findall(pattern, response_text)
        for match in matches:
            cleaned = clean_translation_text(match)
            if is_valid_translation(cleaned) and len(cleaned) >= 2:
                return cleaned, 0.5
    
    # 最後降級：返回前50字符
    if len(response_text) > 10:
        fallback = response_text[:50].strip()
        return fallback, 0.1
    
    return None, 0.0


def clean_translation_text(text: str) -> str:
    """
    清理提取的翻譯文本
    """
    if not text:
        return ""
    
    # 移除前後的標點符號和空白
    text = re.sub(r'^[：:、，。；;「」『』\s\*•\-]+', '', text)
    text = re.sub(r'[：:、，。；;「」『』\s\*•\-]+$', '', text)
    
    # 移除多餘的換行和空格
    text = re.sub(r'\s+', ' ', text).strip()
    
    # 移除括號說明 (如果在末尾)
    text = re.sub(r'\([^)]*\)$', '', text).strip()
    text = re.sub(r'（[^）]*）$', '', text).strip()
    
    # 移除常見的格式標記
    text = re.sub(r'^[\d\.\)\s]*', '', text)  # 移除開頭的數字和點
    
    return text


def is_valid_translation(translation: str) -> bool:
    """
    驗證翻譯是否有效
    """
    if not translation or len(translation) < 2:
        return False
    
    # 不能只是關鍵字
    invalid_keywords = [
        "中文翻譯", "翻譯", "中文", "意思", "釋義", "中文翻译",
        "translation", "meaning", "definition"
    ]
    if translation.lower() in [kw.lower() for kw in invalid_keywords]:
        return False
    
    # 長度限制
    if len(translation) > 100:
        return False
    
    # 必須包含中文字符
    if not re.search(r'[\u4e00-\u9fff]', translation):
        return False
    
    # 不能全是標點符號
    if re.match(r'^[^\u4e00-\u9fffA-Za-z0-9]+$', translation):
        return False
    
    return True


def extract_example_sentence(response_text: str) -> Optional[dict]:
    """
    增強版例句提取 - 支持中英文分離和多種格式
    """
    patterns = [
        # 基本例句格式，中英文分離
        r'例句[：:]\s*([^（。\n]*?)（([^）]*?)）',
        r'2\.\s*\*?\*?例句\*?\*?[：:]\s*([^（。\n]*?)（([^）]*?)）',
        
        # 對話格式（引號包圍）
        r'"([^"]*?)"[^（]*?（([^）]*?)）',
        
        # 編號列表格式（新增）
        r'2\.\s*例句[：:]\s*([^。\n]*\.)',
        r'[2２]\.\s*例句[：:]\s*([^。\n]*[。!?])',
        
        # 基本例句格式（無中文翻譯）
        r'例句[：:]\s*([^。\n]*[。!?])',
        r'2\.\s*\*?\*?例句\*?\*?[：:]\s*([^。\n]*[。!?])',
        r'Example[：:]\s*([^。\n]*[。!?])',
        
        # 多行例句格式
        r'## 2\. 例句\s*\n\s*([^。\n]*[。!?])',
        r'2\.\s*例句\s*\n\s*([^。\n]*[。!?])',
        
        # 尋找獨立的英文句子（過濾表情符號）
        r'([A-Z][^。💫🌟✨📖🔄]*[.!?])',
    ]
    
    for pattern in patterns:
        matches = re.findall(pattern, response_text, re.IGNORECASE)
        for match in matches:
            if isinstance(match, tuple):
                # 處理帶中文翻譯的例句
                english_sentence = match[0].strip()
                chinese_translation = match[1].strip() if len(match) > 1 else None
                
                # 清理英文句子中的中文字符
                english_sentence = re.sub(r'[（）\u4e00-\u9fff]', '', english_sentence).strip()
                # 清理中文翻譯中的英文字符（保留基本標點）
                if chinese_translation:
                    chinese_translation = re.sub(r'[A-Za-z"]', '', chinese_translation).strip()
                    
            else:
                english_sentence = match.strip()
                chinese_translation = None
            
            # 驗證例句品質
            if is_valid_example_sentence(english_sentence):
                return {
                    "english": english_sentence,
                    "chinese": chinese_translation,
                    "type": classify_sentence_type(english_sentence),
                    "confidence": calculate_sentence_confidence(english_sentence, chinese_translation)
                }
    
    return None


def is_valid_example_sentence(sentence: str) -> bool:
    """驗證例句是否有效"""
    if not sentence or len(sentence) < 5:
        return False
    
    # 必須包含英文字母
    if not re.search(r'[A-Za-z]', sentence):
        return False
    
    # 長度合理
    if len(sentence) > 200:
        return False
    
    # 檢查基本動詞
    verb_patterns = [
        r'\b(is|are|was|were|am)\b',  # be動詞
        r'\b(have|has|had)\b',  # 助動詞
        r'\b(do|does|did)\b',  # 助動詞
        r'\b(will|would|can|could|should|must|may|might)\b',  # 情態動詞
        r'\b\w+ed\b',  # 過去式
        r'\b\w+ing\b',  # 現在分詞
    ]
    
    has_verb = False
    for pattern in verb_patterns:
        if re.search(pattern, sentence, re.IGNORECASE):
            has_verb = True
            break
    
    # 檢查第三人稱單數（更嚴格）
    if not has_verb:
        # 檢查是否有主語 + 第三人稱單數動詞的結構
        third_person_pattern = r'\b(he|she|it|[A-Z]\w*)\s+\w+s\b'
        if re.search(third_person_pattern, sentence, re.IGNORECASE):
            has_verb = True
    
    # 檢查祈使句（新增）
    if not has_verb:
        # 祈使句通常以動詞原形開始，或者以 Please 開始
        imperative_patterns = [
            r'^\s*Please\s+\w+',  # Please + 動詞
            r'^\s*(Send|Give|Take|Make|Go|Come|Look|Listen|Read|Write|Call|Email|Submit)\b',  # 常見祈使動詞
        ]
        for pattern in imperative_patterns:
            if re.search(pattern, sentence, re.IGNORECASE):
                has_verb = True
                break
    
    # 必須有基本的句子結構：至少有主語的概念或祈使句結構
    has_subject = bool(re.search(r'\b(I|you|he|she|it|we|they|this|that|the|a|an)\b', sentence, re.IGNORECASE))
    
    # 祈使句不需要明顯主語
    is_imperative = sentence.strip().lower().startswith('please') or re.search(r'^\s*[A-Z]\w+\s+\w+', sentence)
    
    return has_verb and (has_subject or is_imperative)


def classify_sentence_type(sentence: str) -> str:
    """分類句子類型"""
    if len(sentence) < 20:
        return "simple"
    elif '"' in sentence or "'" in sentence:
        return "dialogue"
    elif ',' in sentence and len(sentence) > 40:
        return "complex"
    else:
        return "standard"


def calculate_sentence_confidence(english: str, chinese: Optional[str]) -> float:
    """計算例句信心度"""
    confidence = 0.5
    
    # 基本英文句子結構 (+0.3)
    if is_valid_example_sentence(english):
        confidence += 0.3
    
    # 有中文翻譯 (+0.2)
    if chinese and len(chinese) > 2:
        confidence += 0.2
    
    # 句子完整性 (+0.1)
    if english.endswith(('.', '!', '?')):
        confidence += 0.1
    
    return min(confidence, 1.0)


def extract_synonyms(response_text: str) -> dict:
    """
    增強版同義詞提取 - 支持分類和分級
    """
    patterns = [
        # 多行格式優先（更具體的模式）
        r'\*\*同義詞\*\*[：:]?\s*\n((?:\s*[-•*]?\s*[^\n]+\n?)+)',
        r'## 3\. 同義詞\s*\n\s*((?:\s*-?\s*[^\n]+\n?)+)',
        r'3\.\s*同義詞\s*\n\s*((?:\s*-?\s*[^\n]+\n?)+)',
        r'同義詞[：:]?\s*\n\s*((?:\s*[-•*]?\s*[^\n]+\n?)+)',
        
        # 單行格式
        r'同義詞[：:]\s*([^\n]+)',
        r'3\.\s*\*?\*?同義詞\*?\*?[：:]([^\n]+)',
        r'近義詞[：:]\s*([^\n]+)',
        r'類似詞[：:]\s*([^\n]+)',
        r'相似詞[：:]\s*([^\n]+)',
        r'\*\*同義詞\*\*[：:]\s*([^\n]+)',
    ]
    
    result = {
        "synonyms": [],
        "categorized": {
            "basic": [],
            "intermediate": [],
            "advanced": []
        },
        "with_definitions": {},
        "confidence": 0.0
    }
    
    for pattern in patterns:
        match = re.search(pattern, response_text, re.IGNORECASE | re.MULTILINE)
        if match:
            synonyms_text = match.group(1)
            parsed_synonyms = parse_synonyms_list_enhanced(synonyms_text)
            
            if parsed_synonyms["synonyms"]:
                result = parsed_synonyms
                result["confidence"] = calculate_synonyms_confidence(result)
                return result
    
    return result


def parse_synonyms_list_enhanced(text: str) -> dict:
    """
    增強版同義詞列表解析
    """
    result = {
        "synonyms": [],
        "categorized": {
            "basic": [],
            "intermediate": [],
            "advanced": []
        },
        "with_definitions": {},
        "confidence": 0.0
    }
    
    # 清理文本
    text = re.sub(r'^[\s\-•*\d\.\)]+', '', text.strip())
    
    # 處理多行格式（每行一個同義詞）
    if '\n' in text:
        lines = text.split('\n')
        for line in lines:
            line = line.strip()
            if line:
                # 移除項目符號
                line = re.sub(r'^[\s\-•*\d\.\)]+', '', line)
                process_synonym_item(line, result)
    else:
        # 多種分隔符拆分
        items = re.split(r'[,，、;；]', text)
        for item in items:
            item = item.strip()
            if item:
                process_synonym_item(item, result)
    
    # 限制數量並去重
    result["synonyms"] = list(dict.fromkeys(result["synonyms"]))[:8]
    
    return result


def process_synonym_item(item: str, result: dict):
    """處理單個同義詞項目"""
    # 移除項目符號和編號
    item = re.sub(r'^[\s\-•*\d\.\)]+', '', item.strip())
    
    if not item:
        return
    
    # 檢查是否有中文解釋
    definition_match = re.search(r'^([A-Za-z\-]+)\s*[（(]([^)）]*)[)）]', item)
    
    if definition_match:
        word = definition_match.group(1).strip()
        definition = definition_match.group(2).strip()
        
        if is_valid_synonym(word):
            result["synonyms"].append(word)
            result["with_definitions"][word] = definition
            # 根據難度分類
            category = classify_word_difficulty(word)
            result["categorized"][category].append(word)
    else:
        # 沒有定義的同義詞，直接處理
        # 清理單詞
        cleaned_word = re.sub(r'[（(][^)）]*[)）]', '', item).strip()
        cleaned_word = re.sub(r'[^\w\-]', '', cleaned_word)
        
        if is_valid_synonym(cleaned_word):
            result["synonyms"].append(cleaned_word)
            category = classify_word_difficulty(cleaned_word)
            result["categorized"][category].append(cleaned_word)


def is_valid_synonym(word: str) -> bool:
    """驗證同義詞是否有效"""
    if not word or len(word) < 2 or len(word) > 25:
        return False
    
    # 必須包含英文字母
    if not re.search(r'[A-Za-z]', word):
        return False
    
    # 不能是常見的無效詞
    invalid_words = {
        "and", "or", "the", "a", "an", "in", "on", "at", "to", "for",
        "with", "by", "from", "about", "into", "through", "during",
        "before", "after", "above", "below", "up", "down", "out", "off",
        "over", "under", "again", "further", "then", "once"
    }
    
    return word.lower() not in invalid_words


def classify_word_difficulty(word: str) -> str:
    """根據單字特徵分類難度"""
    word_len = len(word)
    word_lower = word.lower()
    
    # 常見基礎詞
    basic_words = {
        "good", "bad", "big", "small", "nice", "great", "old", "new", 
        "happy", "sad", "easy", "hard", "fast", "slow", "hot", "cold"
    }
    
    # 中級詞彙
    intermediate_words = {
        "beautiful", "wonderful", "amazing", "excellent", "fantastic", 
        "terrible", "awful", "lovely", "pretty", "smart", "clever"
    }
    
    # 高級詞彙
    advanced_words = {
        "magnificent", "extraordinary", "phenomenal", "spectacular", 
        "tremendous", "marvelous", "gorgeous", "stunning", "brilliant",
        "exceptional", "outstanding", "remarkable", "incredible"
    }
    
    # 詞彙表匹配優先
    if word_lower in basic_words:
        return "basic"
    elif word_lower in intermediate_words:
        return "intermediate"
    elif word_lower in advanced_words:
        return "advanced"
    
    # 基於長度的判斷
    if word_len <= 4:
        return "basic"
    elif word_len <= 7:
        return "intermediate"
    else:
        return "advanced"


def calculate_synonyms_confidence(result: dict) -> float:
    """計算同義詞提取信心度"""
    confidence = 0.3
    
    # 基本同義詞數量 (+0.4)
    synonym_count = len(result["synonyms"])
    confidence += min(synonym_count * 0.1, 0.4)
    
    # 有分類信息 (+0.2)
    if any(result["categorized"].values()):
        confidence += 0.2
    
    # 有定義信息 (+0.1)
    if result["with_definitions"]:
        confidence += 0.1
    
    return min(confidence, 1.0)


def calculate_parsing_confidence(results: Dict, translation_confidence: float) -> float:
    """
    計算整體解析信心度
    """
    confidence = 0.0
    
    # 翻譯信心度 (權重 60%)
    if results["translation"] and is_valid_translation(results["translation"]):
        confidence += 0.6 * translation_confidence
    
    # 例句信心度 (權重 25%)
    if results["example_sentence"] and len(results["example_sentence"]) > 10:
        confidence += 0.25
    
    # 同義詞信心度 (權重 15%)
    if results["synonyms"] and len(results["synonyms"]) > 0:
        confidence += 0.15
    
    return min(confidence, 1.0)


# 測試函數
def test_parsing_engine():
    """
    測試解析引擎的基本功能
    """
    test_cases = [
        {
            "name": "Markdown Bold Format",
            "input": "**中文翻譯**：美麗的、漂亮的。",
            "expected_translation": "美麗的、漂亮的"
        },
        {
            "name": "Numbered List Format",
            "input": "## 1. 中文翻譯\n天真的",
            "expected_translation": "天真的"
        },
        {
            "name": "Chinese Quotes Format", 
            "input": "翻譯成中文可以是「極好的」",
            "expected_translation": "極好的"
        }
    ]
    
    print("🧪 測試解析引擎...")
    
    for case in test_cases:
        result = extract_structured_info(case["input"])
        print(f"\n測試案例: {case['name']}")
        print(f"輸入: {case['input']}")
        print(f"期望翻譯: {case['expected_translation']}")
        print(f"實際翻譯: {result['translation']}")
        print(f"信心度: {result['parsing_confidence']:.2f}")
        print(f"使用方法: {result['parsing_methods_used']}")
        
        if result['translation'] == case['expected_translation']:
            print("✅ 測試通過")
        else:
            print("❌ 測試失敗")


if __name__ == "__main__":
    test_parsing_engine()
