from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
from database import get_collection
import google.generativeai as genai
import os
from dotenv import load_dotenv

router = APIRouter()
model = SentenceTransformer('all-MiniLM-L6-v2')

API_KEY = os.getenv("GEMINI_API_KEY")

genai.configure(api_key=API_KEY)
gemini = genai.GenerativeModel('gemini-1.5-flash-latest')

class ChatRequest(BaseModel):
    question: str
    document: str = None

@router.post("/chat")
async def chat(request: ChatRequest):
    try:
        collection = get_collection()
        question_embedding = model.encode([request.question]).tolist()[0]

        where = None
        if request.document:
            where = {"source": request.document}

        results = collection.query(
            query_embeddings=[question_embedding],
            n_results=4,
            where=where
        )

        if not results["documents"][0]:
            raise HTTPException(status_code=404, detail="No documents found.")

        context = "\n\n".join(results["documents"][0])
        sources = results["documents"][0]

        prompt = f"""You are a helpful assistant that answers questions based ONLY on the provided document context.
If the answer is not in the context, say "I couldn't find this information in the document."

Context:
{context}

Question: {request.question}

Answer:"""

        response = gemini.generate_content(prompt)

        return {
            "answer": response.text,
            "sources": sources[:2]
        }

    except Exception as e:
        print(f"CHAT ERROR: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))