# main.py
import os
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from langchain.text_splitter import CharacterTextSplitter
from langchain.chains import RetrievalQA
from langchain_community.document_loaders import TextLoader

# Load API keys from .env
load_dotenv()
google_api_key = os.getenv("GOOGLE_API_KEY")

# 1. Load text file
loader = TextLoader("knowledge.txt")   # make sure you have a sample txt file in your folder
documents = loader.load()

# 2. Split text into chunks
text_splitter = CharacterTextSplitter(chunk_size=500, chunk_overlap=50)
docs = text_splitter.split_documents(documents)

# 3. Use Hugging Face embeddings (MiniLM is lightweight & free)
embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")

# 4. Store embeddings in Chroma (local vector DB)
vectorstore = Chroma.from_documents(docs, embeddings)

# 5. Use Gemini model as LLM
llm = ChatGoogleGenerativeAI(model="gemini-2.0-flash-lite", google_api_key=google_api_key, temperature=0.3)

# 6. Create RAG pipeline (retrieval + LLM)
qa = RetrievalQA.from_chain_type(
    llm=llm,
    retriever=vectorstore.as_retriever(),
    return_source_documents=True
)

# 7. Ask questions
while(True):
    print("\n")
    print("-"*100)
    query = input("Enter Your Query: ")
    
    if query.lower() == "q":
        break
    
    result = qa.invoke({"query": query})

    print("\nQuery:", query)
    print("\nAnswer:", result["result"])
    print("\nSources:", [doc.metadata["source"] for doc in result["source_documents"]])
    print("Press q to exit")
    print("-"*100)
