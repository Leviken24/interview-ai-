import io
import re
from pypdf import PdfReader

def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    """Extract clean text content from a PDF byte stream."""
    try:
        reader = PdfReader(io.BytesIO(pdf_bytes))
        full_text = []
        for idx, page in enumerate(reader.pages):
            text = page.extract_text()
            if text:
                full_text.append(text)
        combined = "\n\n".join(full_text)
        # Normalize whitespace
        combined = re.sub(r'[ \t]+', ' ', combined)
        combined = re.sub(r'\n{3,}', '\n\n', combined)
        return combined.strip()
    except Exception as e:
        print(f"Error extracting text from PDF: {e}")
        return ""
