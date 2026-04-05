from fastapi import APIRouter, UploadFile, File, HTTPException
from sentence_transformers import SentenceTransformer
from database import get_collection
import fitz
import os

router = APIRouter()
model = SentenceTransformer('all-MiniLM-L6-v2')

def extract_text_from_pdf(file_bytes):
    doc = fitz.open(stream=file_bytes, filetype="pdf")
    text = ""
    for page in doc:
        text += page.get_text()
    return text

def chunk_text(text, chunk_size=500, overlap=50):
    words = text.split()
    chunks = []
    for i in range(0, len(words), chunk_size - overlap):
        chunk = " ".join(words[i:i + chunk_size])
        if chunk:
            chunks.append(chunk)
    return chunks

@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files allowed")
    
    contents = await file.read()
    
    # Extract text
    text = extract_text_from_pdf(contents)
    if not text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from PDF")
    
    # Chunk text
    chunks = chunk_text(text)
    
    # Generate embeddings
    embeddings = model.encode(chunks).tolist()
    
    # Store in ChromaDB
    collection = get_collection()
    collection.delete(where={"source": file.filename})
    
    collection.add(
        documents=chunks,
        embeddings=embeddings,
        ids=[f"{file.filename}_{i}" for i in range(len(chunks))],
        metadatas=[{"source": file.filename, "chunk": i} for i in range(len(chunks))]
    )
    
    return {
        "message": f"Document uploaded successfully",
        "filename": file.filename,
        "chunks": len(chunks)
    }

@router.get("/documents")
def list_documents():
    collection = get_collection()
    results = collection.get()
    sources = list(set([m["source"] for m in results["metadatas"]])) if results["metadatas"] else []
    return {"documents": sources}