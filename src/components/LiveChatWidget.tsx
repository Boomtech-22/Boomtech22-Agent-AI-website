import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, UserCheck, X } from 'lucide-react';
import type { ChatSession } from '../types/agency.ts';
import { trackConversionEvent } from '../utils/analytics.ts';

interface ChatStatus {
  online: boolean;
  agentName: string;
  welcomeMessage: string;
}

export const LiveChatWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<ChatStatus>({
    online: true,
    agentName: 'Boomtech22 Strategy Desk',
    welcomeMessage:
      'Welcome to Boomtech22 Agency. Ask us about website builds, SEO, or Google Ads.',
  });
  const [session, setSession] = useState<ChatSession | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/chat/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ChatStatus | null) => {
        if (data) setStatus(data);
      })
      .catch(() => {});
  }, [open]);

  useEffect(() => {
    if (!open || !session?.id) return;
    const timer = window.setInterval(() => {
      fetch(`/api/chat/session/${encodeURIComponent(session.id)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { session?: ChatSession } | null) => {
          if (data?.session) setSession(data.session);
        })
        .catch(() => {});
    }, 5000);
    return () => window.clearInterval(timer);
  }, [open, session?.id]);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, session?.messages.length]);

  const handleStartSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!messageInput.trim()) {
      setError('Please enter a message to get started.');
      return;
    }
    if (!status.online && (!name.trim() || !email.trim())) {
      setError('Please enter your name and email so our team can reply.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/chat/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim() || 'Website Visitor',
          email: email.trim(),
          message: messageInput.trim(),
          offlineLead: !status.online,
        }),
      });
      const data = (await res.json()) as { session?: ChatSession; error?: string };
      if (!res.ok || !data.session) {
        setError(data.error || 'Unable to start chat right now.');
      } else {
        setSession(data.session);
        setMessageInput('');
        trackConversionEvent('cta_click', {
          location: 'live_chat_widget',
          mode: status.online ? 'online_chat' : 'offline_lead',
        });
      }
    } catch {
      setError('Connection issue while sending your message.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !messageInput.trim()) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(`/api/chat/session/${encodeURIComponent(session.id)}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: messageInput.trim() }),
      });
      const data = (await res.json()) as { session?: ChatSession; error?: string };
      if (!res.ok || !data.session) {
        setError(data.error || 'Could not send message.');
      } else {
        setSession(data.session);
        setMessageInput('');
      }
    } catch {
      setError('Connection issue while sending message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed bottom-16 sm:bottom-6 right-4 sm:right-6 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Boomtech22 Agency live chat"
          className="inline-flex items-center gap-2.5 h-12 px-4 sm:px-5 rounded-full bg-[#090A0D] text-white border border-slate-700 shadow-lg hover:bg-slate-900 transition-colors"
        >
          <MessageCircle className="w-5 h-5 text-[#D4A24E]" aria-hidden="true" />
          <span className="text-sm font-semibold whitespace-nowrap">
            {status.online ? 'Live Chat' : 'Leave a Message'}
          </span>
        </button>
      ) : (
        <section
          aria-label="Boomtech22 Agency Live Chat"
          className="w-[calc(100vw-2rem)] sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
        >
          {/* Header */}
          <div className="bg-[#090A0D] text-white px-5 py-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">{status.agentName}</div>
              <div className="text-xs text-slate-300 mt-0.5">
                {status.online ? 'Available · Typical reply in minutes' : 'Team currently away · Leave details for fast reply'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close live chat"
              className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          {!session ? (
            <form onSubmit={handleStartSession} className="p-4 sm:p-5 space-y-3.5 overflow-y-auto">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 leading-relaxed">
                {status.online
                  ? status.welcomeMessage
                  : 'Our specialists are currently away from the live desk. Enter your name, email, and question below and we will follow up directly.'}
              </div>

              <div className="space-y-3">
                <div>
                  <label htmlFor="chat-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Name {!status.online ? '*' : '(Optional)'}
                  </label>
                  <input
                    id="chat-name"
                    type="text"
                    required={!status.online}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#090A0D]"
                  />
                </div>
                <div>
                  <label htmlFor="chat-email" className="block text-xs font-medium text-slate-700 mb-1">
                    Email {!status.online ? '*' : '(Optional for transcript)'}
                  </label>
                  <input
                    id="chat-email"
                    type="email"
                    required={!status.online}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#090A0D]"
                  />
                </div>
                <div>
                  <label htmlFor="chat-message" className="block text-xs font-medium text-slate-700 mb-1">
                    How can we help? *
                  </label>
                  <textarea
                    id="chat-message"
                    rows={3}
                    required
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Ask about a new website, SEO, or Google Ads..."
                    className="w-full p-3 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#090A0D]"
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-[#D4A24E] hover:bg-[#C8943E] text-[#090A0D] text-sm font-semibold transition-colors disabled:opacity-60"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? 'Sending...'
                    : status.online
                      ? 'Start Chat'
                      : 'Send Message & Request Reply'}
                </span>
              </button>
            </form>
          ) : (
            <>
              <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-slate-50 min-h-[220px] max-h-[320px]">
                {session.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.sender === 'visitor' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        msg.sender === 'visitor'
                          ? 'bg-[#090A0D] text-white'
                          : msg.sender === 'system'
                            ? 'bg-slate-200/80 text-slate-800 border border-slate-300'
                            : 'bg-white text-slate-800 border border-slate-200'
                      }`}
                    >
                      <div className="text-[11px] opacity-75 mb-1 font-medium">
                        {msg.senderName}
                      </div>
                      <p>{msg.text}</p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {session.status === 'offline_lead' ? (
                <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <UserCheck className="w-4 h-4 text-[#94631A] shrink-0" aria-hidden="true" />
                    <span>Saved to our desk ({session.visitorEmail}).</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSession(null)}
                    className="text-xs font-semibold text-[#94631A] hover:text-[#090A0D] whitespace-nowrap"
                  >
                    New inquiry
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSendFollowUp}
                  className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
                >
                  <label htmlFor="chat-followup" className="sr-only">
                    Reply message
                  </label>
                  <input
                    id="chat-followup"
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 h-10 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#090A0D]"
                  />
                  <button
                    type="submit"
                    disabled={submitting || !messageInput.trim()}
                    aria-label="Send chat message"
                    className="h-10 px-3.5 rounded-lg bg-[#090A0D] hover:bg-slate-800 text-white inline-flex items-center justify-center disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
};
