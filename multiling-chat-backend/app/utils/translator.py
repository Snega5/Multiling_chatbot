from googletrans import Translator

# Language code mapping
LANGUAGE_CODES = {
    'Tamil': 'ta',
    'Malayalam': 'ml',
    'Hindi': 'hi',
    'English': 'en',
    'Telugu': 'te',
    'Kannada': 'kn',
    'Bengali': 'bn',
    'Marathi': 'mr'
}

def get_language_code(language_name):
    """Get language code from language name"""
    return LANGUAGE_CODES.get(language_name, 'en')

def translate_text(text, from_lang, to_lang):
    """
    Translate text from one language to another
    
    Args:
        text (str): Text to translate
        from_lang (str): Source language name (e.g., 'Tamil')
        to_lang (str): Target language name (e.g., 'Malayalam')
    
    Returns:
        str: Translated text
    """
    try:
        # Get language codes
        src_code = get_language_code(from_lang)
        dest_code = get_language_code(to_lang)
        
        # If same language, return original text
        if src_code == dest_code:
            return text
        
        # Initialize translator
        translator = Translator()
        
        # Translate
        translation = translator.translate(text, src=src_code, dest=dest_code)
        
        return translation.text
    
    except Exception as e:
        print(f"Translation error: {str(e)}")
        return f"[Translation failed: {text}]"

def detect_language(text):
    """
    Detect the language of the given text
    
    Args:
        text (str): Text to detect language
    
    Returns:
        str: Detected language name
    """
    try:
        translator = Translator()
        detection = translator.detect(text)
        
        # Reverse lookup language name
        for lang_name, lang_code in LANGUAGE_CODES.items():
            if lang_code == detection.lang:
                return lang_name
        
        return 'English'  # Default
    
    except Exception as e:
        print(f"Language detection error: {str(e)}")
        return 'English'