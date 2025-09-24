import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, AlertCircle, Bot, User } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface AIConfig {
  apiKey: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

interface AIChatProps {
  config?: AIConfig;
  placeholder?: string;
  className?: string;
  showHistory?: boolean;
  maxHeight?: string;
}

const AIChat: React.FC<AIChatProps> = ({
  config,
  placeholder = "Ask me anything...",
  className = "",
  showHistory = true,
  maxHeight = "500px"
}) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState(config?.apiKey || '');
  const [showConfig, setShowConfig] = useState(!config?.apiKey);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateResponse = async (prompt: string) => {
    if (!apiKey) {
      setError('Please provide an OpenAI API key');
      setShowConfig(true);
      return;
    }

    setLoading(true);
    setError(null);

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: prompt,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: config?.model || 'gpt-3.5-turbo',
          messages: [
            ...messages.map(m => ({ role: m.role, content: m.content })),
            { role: 'user', content: prompt }
          ],
          temperature: config?.temperature || 0.7,
          max_tokens: config?.maxTokens || 500
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.choices[0].message.content,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while generating response');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    if (input.trim() && !loading) {
      generateResponse(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const clearHistory = () => {
    setMessages([]);
    setError(null);
  };

  return (
    <div className={`ai-chat-container ${className}`}>
      {/* API Key Configuration */}
      {showConfig && (
        <div className="config-panel">
          <div className="config-header">
            <AlertCircle className="icon-warning" />
            <div>
              <p className="config-title">API Key Required</p>
              <p className="config-subtitle">Enter your OpenAI API key to use this chat</p>
            </div>
          </div>
          <div className="config-input-group">
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              className="config-input"
            />
            <button
              onClick={() => setShowConfig(false)}
              disabled={!apiKey}
              className="config-save-btn"
            >
              Save
            </button>
          </div>
        </div>
      )}

      {/* Chat Messages */}
      {showHistory && messages.length > 0 && (
        <div className="chat-history" style={{ maxHeight }}>
          <div className="chat-header">
            <span>Conversation</span>
            <button onClick={clearHistory} className="clear-btn">
              Clear
            </button>
          </div>
          <div className="messages-container" style={{ maxHeight: `calc(${maxHeight} - 48px)` }}>
            {messages.map((message) => (
              <div
                key={message.id}
                className={`message ${message.role === 'user' ? 'user-message' : 'assistant-message'}`}
              >
                <div className="message-content">
                  <div className={`avatar ${message.role === 'user' ? 'user-avatar' : 'assistant-avatar'}`}>
                    {message.role === 'user' ? (
                      <User className="avatar-icon" />
                    ) : (
                      <Bot className="avatar-icon" />
                    )}
                  </div>
                  <div className={`message-bubble ${message.role === 'user' ? 'user-bubble' : 'assistant-bubble'}`}>
                    <p>{message.content}</p>
                    <span className="timestamp">
                      {message.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="message assistant-message">
                <div className="message-content">
                  <div className="avatar assistant-avatar">
                    <Bot className="avatar-icon" />
                  </div>
                  <div className="message-bubble assistant-bubble">
                    <Loader2 className="loading-spinner" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="error-panel">
          <AlertCircle className="icon-error" />
          <div>
            <p className="error-title">Error</p>
            <p className="error-message">{error}</p>
          </div>
        </div>
      )}

      {/* Input Field */}
      <div className="input-container">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={loading}
          className="chat-input"
        />
        <button
          onClick={handleSubmit}
          disabled={loading || !input.trim()}
          className="send-button"
        >
          {loading ? (
            <Loader2 className="loading-spinner" />
          ) : (
            <Send className="send-icon" />
          )}
        </button>
      </div>

      {/* Configuration Toggle */}
      {!showConfig && (
        <div className="config-toggle">
          <button onClick={() => setShowConfig(true)} className="config-toggle-btn">
            Configure API
          </button>
        </div>
      )}
    </div>
  );
};

export default AIChat;