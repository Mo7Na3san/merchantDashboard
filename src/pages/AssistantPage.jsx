// ============================================================
//  ShopAI — AI Assistant Page (Live Claude API)
// ============================================================

import { useState, useRef, useEffect } from 'react';
import { Card, Button, TypingIndicator } from '../components/UIComponents.jsx';
import { buildProductContext, formatCurrency } from '../utils/businessLogic.js';

const QUICK_PROMPTS = [
  'Do you have wireless earbuds under $100?',
  'What fitness products do you sell?',
  'Show me your kitchen items',
  "I'm looking for a gift under $50",
  'What items are currently in stock?',
  'What are your bestselling products?',
];

/* ----------------------------------------------------------
   Chat message bubble
   ---------------------------------------------------------- */
function ChatMessage({ role, text }) {
  const isUser = role === 'user';
  return (
    <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
      {!isUser && (
        <div style={{
          width: 28, height: 28, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--accent), #a78bfa)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 12, flexShrink: 0, marginRight: 8, marginTop: 2,
        }}>✦</div>
      )}
      <div className={isUser ? 'chat-msg-user' : 'chat-msg-bot'}>
        {text}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------
   AI Assistant Page
   ---------------------------------------------------------- */
export default function AssistantPage({ products }) {
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: "Hi! I'm your AI shopping assistant, powered by your product catalog. Ask me anything — I can help shoppers find the perfect product, check stock, compare options, and more.",
    },
  ]);
  const [input, setInput]       = useState('');
  const [thinking, setThinking] = useState(false);
  const [error, setError]       = useState(null);
  const bottomRef               = useRef();
  const inputRef                = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking]);

  const sendMessage = async (text) => {
    if (!text.trim() || thinking) return;

    const userMsg = text.trim();
    setInput('');
    setError(null);
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setThinking(true);

    const productContext = buildProductContext(products);

    const systemPrompt = `You are a helpful and friendly AI shopping assistant embedded in an e-commerce store.

Your product catalog:
${productContext}

Guidelines:
- Be concise, warm, and helpful (2-4 sentences max per reply)
- Recommend specific products with their prices
- Mention stock availability when relevant (out of stock / low stock)
- If asked about something outside the catalog, politely say it's not available
- Never make up products that aren't in the catalog
- Use natural conversational language, not bullet points`;

    try {
      const historyForApi = messages
        .filter(m => m.role !== 'ai' || messages.indexOf(m) > 0)
        .slice(-10)
        .map(m => ({
          role: m.role === 'ai' ? 'assistant' : 'user',
          content: m.text,
        }));

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: systemPrompt,
          messages: [
            ...historyForApi,
            { role: 'user', content: userMsg },
          ],
        }),
      });

      if (!response.ok) throw new Error(`API error ${response.status}`);

      const data = await response.json();
      const reply = data.content?.[0]?.text || "I couldn't find a good match. Try rephrasing your question!";
      setMessages(prev => [...prev, { role: 'ai', text: reply }]);
    } catch (err) {
      setError('Connection error. Please try again.');
      setMessages(prev => [...prev, {
        role: 'ai',
        text: "I'm having trouble connecting right now. Please try again in a moment!",
      }]);
    } finally {
      setThinking(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleQuickPrompt = (prompt) => {
    sendMessage(prompt);
  };

  const handleClear = () => {
    setMessages([{
      role: 'ai',
      text: "Chat cleared! I'm ready to help shoppers find the perfect product. What are you looking for?",
    }]);
    setError(null);
  };

  const validProducts = products.filter(p => p._valid !== false && p.status !== 'error');

  return (
    <div className="page-container fade-in">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">AI Assistant Preview</h1>
        <p className="page-subtitle">
          Test your shopping assistant live with your current product catalog.
          This is exactly what your customers will experience.
        </p>
      </div>

      {/* Production warning */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', gap: 10,
        padding: '12px 16px', marginBottom: 20,
        background: 'rgba(245,166,35,0.08)', border: '1px solid rgba(245,166,35,0.2)',
        borderRadius: 'var(--radius-md)', fontSize: 13, color: 'var(--amber)', lineHeight: 1.5,
      }}>
        <span style={{ flexShrink: 0, marginTop: 1 }}>⚠</span>
        <span>
          <strong>Production note:</strong> This preview calls the Claude API directly from the browser.
          Before going live, route requests through your own backend proxy to keep your API key secret.
        </span>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Chat window */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="ai-chat-container">
            {/* Header */}
            <div className="ai-chat-header">
              <div style={{
                width: 34, height: 34, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--accent), #a78bfa)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, flexShrink: 0,
              }}>✦</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', fontFamily: 'var(--font-head)' }}>
                  ShopAI Assistant
                </div>
                <div style={{ fontSize: 11, color: 'var(--green)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', display: 'inline-block' }} />
                  Online · {validProducts.length} products loaded
                </div>
              </div>
              <button
                className="btn btn-ghost btn-sm"
                style={{ marginLeft: 'auto' }}
                onClick={handleClear}
                title="Clear conversation"
              >
                Clear
              </button>
            </div>

            {/* Messages */}
            <div className="ai-chat-body" role="log" aria-live="polite" aria-label="Chat messages">
              {messages.map((m, i) => (
                <ChatMessage key={i} role={m.role} text={m.text} />
              ))}
              {thinking && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--accent), #a78bfa)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, flexShrink: 0,
                  }}>✦</div>
                  <TypingIndicator />
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="ai-chat-footer">
              <input
                ref={inputRef}
                className="ai-chat-input"
                placeholder="Ask about products, availability, recommendations…"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={thinking}
                aria-label="Chat input"
              />
              <Button
                variant="primary"
                size="sm"
                onClick={() => sendMessage(input)}
                disabled={thinking || !input.trim()}
              >
                {thinking ? '…' : 'Send'}
              </Button>
            </div>
          </div>

          {error && (
            <div style={{ fontSize: 12, color: 'var(--red)', padding: '4px 4px' }}>
              ⚠ {error}
            </div>
          )}
        </div>

        {/* Right panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Quick prompts */}
          <Card title="⚡ Quick test prompts">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {QUICK_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleQuickPrompt(prompt)}
                  disabled={thinking}
                  style={{
                    padding: '9px 12px',
                    background: 'var(--bg3)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    fontSize: 13,
                    color: 'var(--text2)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s',
                    fontFamily: 'var(--font-body)',
                  }}
                  onMouseOver={e => {
                    e.currentTarget.style.borderColor = 'var(--accent)';
                    e.currentTarget.style.color = 'var(--text)';
                  }}
                  onMouseOut={e => {
                    e.currentTarget.style.borderColor = 'var(--border)';
                    e.currentTarget.style.color = 'var(--text2)';
                  }}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </Card>

          {/* Catalog summary */}
          <Card title="📦 Loaded catalog">
            <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 10 }}>
              {validProducts.length} products available to the assistant.
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
              {[...new Set(validProducts.map(p => p.category))].map(cat => (
                <span key={cat} className="tag">{cat}</span>
              ))}
            </div>
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
              {validProducts.slice(0, 4).map(p => (
                <div key={p.id} style={{
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', padding: '5px 0',
                  borderBottom: '1px solid var(--border)',
                  fontSize: 12,
                }}>
                  <span style={{ color: 'var(--text2)' }}>{p.name}</span>
                  <span style={{ color: 'var(--text)', fontWeight: 500 }}>
                    {typeof p.price === 'number' ? formatCurrency(p.price) : p.price}
                  </span>
                </div>
              ))}
              {validProducts.length > 4 && (
                <div style={{ fontSize: 11, color: 'var(--text4)', paddingTop: 8 }}>
                  +{validProducts.length - 4} more products…
                </div>
              )}
            </div>
          </Card>

          {/* Performance stats */}
          <Card title="📊 Assistant stats (this month)" size="sm">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[
                { label: 'Impressions', value: '4,821' },
                { label: 'Conversations', value: '891' },
                { label: 'Products clicked', value: '2,104' },
                { label: 'Conversion assist', value: '23%' },
              ].map(s => (
                <div key={s.label} style={{
                  background: 'var(--bg3)', borderRadius: 8,
                  padding: '10px 12px', border: '1px solid var(--border)',
                }}>
                  <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 3 }}>{s.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'var(--font-head)' }}>{s.value}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
