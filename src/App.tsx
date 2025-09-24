import React from 'react';
import AIChat from './components/AIChat';
import './components/AIChat.css';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>AI Chat Assistant</h1>
        <p>Powered by OpenAI GPT</p>
      </header>
      
      <main className="App-main">
        <AIChat
          placeholder="What would you like to know?"
          showHistory={true}
          maxHeight="600px"
          config={{
            apiKey: process.env.REACT_APP_OPENAI_API_KEY || '',
            model: 'gpt-3.5-turbo',
            temperature: 0.7,
            maxTokens: 500
          }}
        />
      </main>
      
      <footer className="App-footer">
        <p>Type your question and press Enter to chat</p>
      </footer>
    </div>
  );
}

export default App;