📚 RAG Chatbot

An interactive Retrieval-Augmented Generation (RAG) chatbot that allows users to upload documents (PDF, TXT, DOCX, etc.), processes them, and enables question-answering using Hugging Face embeddings and Google Gemini as the LLM.

🚀 Features
	•	📤 Upload documents (PDF, TXT, DOCX, etc.)
	•	🧩 Extracts and splits text into chunks
	•	🧠 Creates embeddings using Hugging Face models
	•	🔎 Retrieves the most relevant context using FAISS vector database
	•	💬 Generates answers using Google Gemini LLM with context from uploaded documents
	•	🎨 Frontend built with React + TailwindCSS for a clean UI

⸻

🛠️ Tech Stack

Backend
	•	FastAPI (Python backend framework)
	•	PyPDF2 / docx / txt parsing for document processing
	•	Hugging Face Transformers for embeddings
	•	FAISS for vector search
	•	Google Gemini API for LLM responses

Frontend
	•	React (Vite)
	•	TailwindCSS for styling
	•	Lucide-react for icons
	•	Simple and clean chat UI with file upload

⸻

