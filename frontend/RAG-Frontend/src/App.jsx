import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { 
  Upload, Send, FileText, Bot, User, 
  Loader2, Lightbulb, ChevronRight 
} from 'lucide-react';
import './style.css';

function App() {
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [uploaded, setUploaded] = useState(false);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const chatRef = useRef(null);
  const fileInputRef = useRef(null);

  // Example questions to suggest to the user
  const exampleQuestions = [
    "What is this document about?",
    "Can you summarize the key points?",
    "What are the main conclusions?",
    "Who is the intended audience for this document?"
  ];

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setFileName(selectedFile.name);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && (droppedFile.type === 'application/pdf' || droppedFile.type === 'text/plain')) {
      setFile(droppedFile);
      setFileName(droppedFile.name);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      setLoading(true);
      const res = await axios.post('http://localhost:8000/upload/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUploaded(true);
      setMessages([{ role: 'bot', content: res.data.message }]);
    } catch (error) {
      console.error(error);
      setMessages([{ role: 'bot', content: 'Error: Upload failed. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleAsk = async (predefinedQuestion = null) => {
    const questionToAsk = predefinedQuestion || question;
    if (!questionToAsk.trim()) return;
    
    setMessages((prev) => [...prev, { role: 'user', content: questionToAsk }]);
    if (!predefinedQuestion) setQuestion('');
    
    try {
      setLoading(true);
      const res = await axios.post('http://localhost:8000/ask/', { 
        question: questionToAsk 
      });
      
      setMessages((prev) => [
        ...prev,
        { 
          role: 'bot', 
          content: res.data.answer, 
          sources: res.data.sources 
        },
      ]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        { 
          role: 'bot', 
          content: 'Error: ' + (error.response?.data?.error || 'Something went wrong. Please try again.') 
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleExampleClick = (example) => {
    setQuestion(example);
  };

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="app-container">
      <div className="app-wrapper">
        {/* Header */}
        <div className="header">
          <div className="header-content">
            <div className="logo">
              <FileText size={32} />
              <h1>DocChat AI</h1>
            </div>
            <p>Upload a document and explore its contents through conversation</p>
          </div>
        </div>

        {/* Main Content */}
        <div className="main-content">
          {!uploaded ? (
            // Upload Section
            <div className="upload-section">
              <div className="upload-container">
                <h2>Upload your document</h2>
                <p className="upload-subtitle">
                  Supported formats: PDF and TXT files
                </p>
                
                <div 
                  className={`drop-zone ${isDragging ? 'drop-zone-active' : ''}`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="drop-zone-content">
                    <Upload size={48} className="upload-icon" />
                    <p className="drop-zone-text">
                      {isDragging ? 'Drop your file here' : 
                       fileName ? fileName : 'Click to browse or drag and drop your file'}
                    </p>
                    {fileName && (
                      <button 
                        className="change-file-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFile(null);
                          setFileName('');
                        }}
                      >
                        Change file
                      </button>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileChange}
                    accept=".pdf,.txt"
                    className="file-input-hidden"
                  />
                </div>
                
                <button
                  onClick={handleUpload}
                  disabled={!file || loading}
                  className="upload-button"
                >
                  {loading ? (
                    <>
                      <Loader2 size={20} className="spinner" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Upload size={20} />
                      Upload Document
                    </>
                  )}
                </button>
                
                <div className="upload-tips">
                  <div className="tips-header">
                    <Lightbulb size={18} />
                    <span>Pro tips</span>
                  </div>
                  <ul>
                    <li>Documents are processed locally in your browser</li>
                    <li>For best results, use text-based PDFs rather than scanned documents</li>
                    <li>Maximum recommended file size: 10MB</li>
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            // Chat Section
            <div className="chat-section">
              <div className="chat-container">
                <div className="chat-header">
                  <h2>Document Conversation</h2>
                  <p>Ask questions about your uploaded document</p>
                  
                  {messages.length <= 1 && (
                    <div className="example-questions">
                      <p>Try asking:</p>
                      <div className="example-buttons">
                        {exampleQuestions.map((q, index) => (
                          <button
                            key={index}
                            onClick={() => handleAsk(q)}
                            className="example-question-btn"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="chat-window" ref={chatRef}>
                  {messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`message ${msg.role === 'user' ? 'message-user' : 'message-bot'}`}
                    >
                      <div className="message-avatar">
                        {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                      </div>
                      <div className="message-content">
                        <p>{msg.content}</p>
                        {msg.sources && msg.sources.length > 0 && (
                          <div className="sources">
                            <p className="sources-title">Source(s):</p>
                            <ul>
                              {msg.sources.map((src, sIdx) => (
                                <li key={sIdx}>
                                  <ChevronRight size={14} />
                                  {src.replace(/^uploaded_/, '')}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {loading && (
                    <div className="message message-bot">
                      <div className="message-avatar">
                        <Bot size={18} />
                      </div>
                      <div className="message-content">
                        <div className="thinking">
                          <Loader2 size={16} className="spinner" />
                          <span>Thinking...</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="chat-input-container">
                  <div className="chat-input-wrapper">
                    <input
                      type="text"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAsk()}
                      placeholder="Ask about your document..."
                      className="chat-input"
                      disabled={loading}
                    />
                    <button
                      onClick={() => handleAsk()}
                      disabled={loading || !question.trim()}
                      className="send-button"
                    >
                      {loading ? (
                        <Loader2 size={18} className="spinner" />
                      ) : (
                        <Send size={18} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;