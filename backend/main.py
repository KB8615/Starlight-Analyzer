from fastapi import FastAPI, UploadFile, File, Query 
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, PlainTextResponse
import pdfplumber
import io
import pandas as pd
import re
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from deep_translator import GoogleTranslator
from docx import Document

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

STOP_WORDS = {"the", "and", "is", "in", "it", "of", "to", "for", "with", "a", "an", "on", "at", "by", "this", "that", "from", "which", "were", "was", "are"}

def get_text_from_pdf(pdf_bytes):
    with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
        return "\n".join([page.extract_text() or "" for page in pdf.pages])

@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    pdf_bytes = await file.read()
    text = get_text_from_pdf(pdf_bytes)
    if not text.strip(): return {"error": "No text extracted"}
    words = re.findall(r"\b\w+\b", text.lower())
    filtered_words = [w for w in words if w not in STOP_WORDS and len(w) > 2]
    freq = pd.Series(filtered_words).value_counts().head(10).to_dict()
    citations = re.findall(r"\[(\d+)\]", text)
    return {"keywords": freq, "word_count": len(words), "citations_found": list(set(citations))}

@app.post("/compare")
async def compare_pdfs(files: list[UploadFile] = File(...)):
    texts = []
    for file in files:
        pdf_bytes = await file.read()
        texts.append(get_text_from_pdf(pdf_bytes))
    if len(texts) < 2: return {"error": "Upload at least two PDFs"}
    vectorizer = CountVectorizer().fit_transform(texts)
    similarity_matrix = cosine_similarity(vectorizer)
    return {"similarity_score": float(similarity_matrix[0][1])}

@app.post("/translate")
async def translate_pdf(file: UploadFile = File(...), target_lang: str = "fr"):
    pdf_bytes = await file.read()
    text = get_text_from_pdf(pdf_bytes)
    chunks = [text[i:i+4000] for i in range(0, len(text), 4000)]
    translated = [GoogleTranslator(source="auto", target=target_lang).translate(c) for c in chunks]
    return {"translated_text": "\n".join(translated)}

@app.post("/convert")
async def convert_pdf(file: UploadFile = File(...), format: str = Query("txt")):
    pdf_bytes = await file.read()
    text = get_text_from_pdf(pdf_bytes)
    if format == "txt": return PlainTextResponse(content=text)
    doc = Document()
    doc.add_paragraph(text)
    buf = io.BytesIO()
    doc.save(buf)
    buf.seek(0)
    return StreamingResponse(buf, media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document")

@app.post("/summary")
async def summarize_pdf(file: UploadFile = File(...)):
    pdf_bytes = await file.read()
    text = get_text_from_pdf(pdf_bytes)
    
    # --- 1. HUMAN-READABLE TITLE GENERATION ---
    phrases = re.findall(r'\b(?:[A-Z][a-z]+\s?){2,6}\b', text) 
    if not phrases:
        words_list = re.sub(r'[^\w\s]', '', text).split()
        grams = [" ".join(words_list[i:i+3]) for i in range(len(words_list)-2)]
        valid_grams = [g for g in grams if not any(w.lower() in STOP_WORDS for w in g.split()[:1])]
        generated_title = pd.Series(valid_grams).value_counts().idxmax() if valid_grams else "Document Analysis"
    else:
        generated_title = pd.Series(phrases).value_counts().idxmax()
    
    # --- 2. HUMAN-READABLE LOGICAL SUMMARY (15-30 Points) ---
    # Split into clean sentences
    sentences = [s.strip() for s in re.split(r'(?<=[.!?]) +', text) if 60 < len(s) < 300]
    
    # Score sentences based on "Significant Word" density
    important_words = pd.Series([w.lower() for w in re.findall(r"\b\w{5,}\b", text) if w.lower() not in STOP_WORDS]).value_counts().head(20).index.tolist()
    
    scored_sentences = []
    for s in sentences:
        score = sum(1 for word in important_words if word in s.lower())
        scored_sentences.append((score, s))
    
    # Sort by score, take top 30, then re-sort by original position to maintain flow
    top_scored = sorted(scored_sentences, key=lambda x: x[0], reverse=True)[:30]
    final_points = [item[1] for item in top_scored]

    return {
        "summary_points": final_points, 
        "auto_title": " ".join(generated_title.split()[:10]).strip().title()
    }
