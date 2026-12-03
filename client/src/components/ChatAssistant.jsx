// client/src/components/ChatAssistant.jsx
// The "Ask Thunai" button and chat panel. Works for guests and logged-in users.

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Send, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { api } from '../services/api.js';
import './ChatAssistant.css';

const ASSISTANT_NAME = 'Thunai';
const MAX_CHIPS = 3;

const fromBot = (data) => ({
  from: 'bot',
  text: data.reply,
  actions: data.actions || [],
  suggestions: data.suggestions || [],
});

function ChatAssistant() {
  const { user } = useAuth();
  const userKey = user ? user.id : 'guest';

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [asked, setAsked] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  // Start a fresh conversation when the person logs in or out
  useEffect(() => {
    setMessages([]);
    setAsked([]);
  }, [userKey]);

  // Load the greeting the first time the panel opens
  useEffect(() => {
    if (!open || messages.length > 0) return undefined;
    let active = true;
    setBusy(true);

    api
      .get('/assistant/start')
      .then((data) => {
        if (active) setMessages([fromBot(data)]);
      })
      .catch((err) => {
        if (active) setMessages([{ from: 'bot', text: err.message, actions: [], suggestions: [] }]);
      })
      .finally(() => setBusy(false));

    return () => {
      active = false;
    };
  }, [open, messages.length, userKey]);

  // Keep the newest message in view inside the panel
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, busy, open]);

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus();
  }, [open, busy]);

  const send = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;

    setMessages((current) => [...current, { from: 'user', text: trimmed }]);
    setAsked((current) => (current.includes(trimmed) ? current : [...current, trimmed]));
    setInput('');
    setBusy(true);

    try {
      const data = await api.post('/assistant/message', { message: trimmed });
      setMessages((current) => [...current, fromBot(data)]);
    } catch (err) {
      setMessages((current) => [
        ...current,
        { from: 'bot', text: err.message, actions: [], suggestions: [] },
      ]);
    } finally {
      setBusy(false);
    }
  };

  // Show at most 3 suggestions, and never one that was already asked
  const last = messages[messages.length - 1];
  const quick =
    last && last.from === 'bot' && !busy
      ? last.suggestions.filter((q) => !asked.includes(q)).slice(0, MAX_CHIPS)
      : [];

  return (
    <>
      <button
        type="button"
        className="assistant__toggle"
        aria-label={'Ask ' + ASSISTANT_NAME}
        aria-expanded={open}
        aria-controls="assistant-panel"
        onClick={() => setOpen(!open)}
      >
        <MessageCircle size={18} aria-hidden="true" />
        <span>Ask {ASSISTANT_NAME}</span>
      </button>

      {open && (
        <section
          id="assistant-panel"
          className="assistant"
          aria-label={'Chat with ' + ASSISTANT_NAME}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
          }}
        >
          <header className="assistant__head">
            <span className="assistant__avatar" aria-hidden="true">T</span>
            <div className="assistant__title">
              <strong>{ASSISTANT_NAME}</strong>
              <small>Your comeback companion</small>
            </div>
            <button type="button" className="assistant__close" aria-label="Close chat" onClick={() => setOpen(false)}>
              <X size={18} aria-hidden="true" />
            </button>
          </header>

          <div className="assistant__list" ref={listRef} aria-live="polite">
            {messages.map((m, index) => (
              <div key={index} className={'bubble bubble--' + m.from}>
                <p>{m.text}</p>
                {m.from === 'bot' && m.actions.length > 0 && (
                  <div className="bubble__actions">
                    {m.actions.map((a) => (
                      <Link key={a.to + a.label} to={a.to} onClick={() => setOpen(false)}>
                        {a.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && <div className="bubble bubble--bot bubble--typing">{ASSISTANT_NAME} is typing...</div>}
          </div>

          {quick.length > 0 && (
            <div className="assistant__quick" aria-label="Suggested questions">
              {quick.map((q) => (
                <button key={q} type="button" onClick={() => send(q)}>
                  {q}
                </button>
              ))}
            </div>
          )}

          <div className="assistant__input">
            <input
              ref={inputRef}
              value={input}
              maxLength={300}
              placeholder="Ask me about ReStartHer"
              aria-label="Your message"
              disabled={busy}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  send(input);
                }
              }}
            />
            <button type="button" aria-label="Send message" disabled={busy || !input.trim()} onClick={() => send(input)}>
              <Send size={18} aria-hidden="true" />
            </button>
          </div>

          <p className="assistant__note">
            {ASSISTANT_NAME} is a rule-based helper, not a person or an AI language model. It answers only from ReStartHer
            and does not guess.
          </p>
        </section>
      )}
    </>
  );
}

export default ChatAssistant;