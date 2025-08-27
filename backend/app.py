import os
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import shutil

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from langchain.text_splitter import CharacterTextSplitter
from langchain.chains import RetrievalQA
from langchain_community.document_loaders import PyPDFLoader, TextLoader

# Load API Key
load_dotenv()
google_api_key = os.getenv("GOOGLE_API_KEY")

app = FastAPI()

# Enable CORS for frontend (React)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

vectorstore = None
qa = None

class QueryRequest(BaseModel):
    question: str

@app.post("/upload/")
async def upload_file(file: UploadFile = File(...)):
    global vectorstore, qa

    file_path = f"uploaded_{file.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Choose loader depending on file type
    if file.filename.endswith(".pdf"):
        loader = PyPDFLoader(file_path)
    else:
        loader = TextLoader(file_path)

    documents = loader.load()

    # Split text
    text_splitter = CharacterTextSplitter(chunk_size=500, chunk_overlap=50)
    docs = text_splitter.split_documents(documents)

    # Embeddings
    embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")

    # Store embeddings
    vectorstore = Chroma.from_documents(docs, embeddings)

    # LLM
    llm = ChatGoogleGenerativeAI(model="gemini-2.0-flash-lite", google_api_key=google_api_key)

    # RAG pipeline
    qa = RetrievalQA.from_chain_type(
        llm=llm,
        retriever=vectorstore.as_retriever(),
        return_source_documents=True
    )

    return {"message": "File uploaded and processed successfully!"}


@app.post("/ask/")
async def ask_question(req: QueryRequest):
    global qa
    if qa is None:
        return {"error": "No file uploaded yet. Please upload a file first."}

    result = qa.invoke({"query": req.question})

    return {
        "question": req.question,
        "answer": result["result"],
        "sources": [doc.metadata.get("source", "Unknown") for doc in result["source_documents"]]
    }