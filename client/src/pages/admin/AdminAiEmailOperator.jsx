import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Bot, CheckCircle2, Mail, Send, Sparkles } from 'lucide-react';

export default function AdminAiEmailOperator() {
  const location = useLocation();
  const incoming = location.state || {};

  const [recipientName, setRecipientName] = useState(incoming.name || '');
  const [recipientEmail, setRecipientEmail] = useState(incoming.email || '');
  const [listingTitle, setListingTitle] = useState(incoming.listingTitle || '');
  const [availability, setAvailability] = useState('Available'); // 'Available' | 'Unavailable'
  const [adminInstruction, setAdminInstruction] = useState('');

  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: 'Hello Admin! Give me the user’s Name, Email, Property Title, and tell me whether the property is Available or Not Available (plus any custom note). I will draft and send the official feedback email from MiEstate.',
    },
  ]);

  const [draftSubject, setDraftSubject] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [sending, setSending] = useState(false);
  const [sendFeedback, setSendFeedback] = useState('');

  useEffect(() => {
    if (incoming.name) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: `Loaded inquiry from ${incoming.name} (${incoming.email || 'Phone user: ' + incoming.phone}) regarding "${incoming.listingTitle}". Choose Available or Not Available below and click "Generate MiEstate Email".`,
        },
      ]);
    }
  }, []);

  const handleGenerateEmail = (e) => {
    e.preventDefault();
    setSendFeedback('');

    const propName = listingTitle.trim() || 'your selected property on MiEstate';
    const extraNote = adminInstruction.trim()
      ? `\nAdditional Note from MiEstate:\n${adminInstruction.trim()}\n`
      : '';

    let subject = '';
    let body = '';

    if (availability === 'Available') {
      subject = `Good News! "${propName}" is Available — MiEstate`;
      body = `Hello ${recipientName.trim()},\n\nThank you for reaching out to MiEstate regarding "${propName}".\n\nWe are pleased to confirm that this property is currently AVAILABLE.\n${extraNote}\nNext Step:\nYou can now proceed to pay the inspection fee on the listing page to unlock the landlord/agent contact details and schedule your physical inspection.\n\nBest regards,\nMiEstate Property Desk`;
    } else {
      subject = `Availability Update on "${propName}" — MiEstate`;
      body = `Hello ${recipientName.trim()},\n\nThank you for reaching out to MiEstate regarding "${propName}".\n\nWe wanted to let you know promptly that this property is currently NOT AVAILABLE, so you do not need to pay an inspection fee for it.\n${extraNote}\nYou can browse similar verified listings on MiEstate anytime, and we will be happy to assist you.\n\nBest regards,\nMiEstate Property Desk`;
    }

    setDraftSubject(subject);
    setDraftBody(body);

    setMessages((prev) => [
      ...prev,
      {
        role: 'user',
        text: `User: ${recipientName} (${recipientEmail}) | Property: ${propName} | Status: ${availability}${
          adminInstruction ? ` | Note: ${adminInstruction}` : ''
        }`,
      },
      {
        role: 'ai',
        text: `I have prepared the official MiEstate ${availability.toUpperCase()} email for ${recipientName}. Review it on the right and click "Send Email as MiEstate" when ready.`,
      },
    ]);
  };

  const handleSendEmail = async () => {
    if (!recipientEmail.trim()) {
      setSendFeedback('Please enter a valid recipient email address.');
      return;
    }

    setSending(true);
    setSendFeedback('');

    try {
      const res = await fetch('/api/availability/admin/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientName,
          recipientEmail,
          subject: draftSubject,
          body: draftBody,
          requestId: incoming.requestId || null,
          availabilityStatus: availability,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSendFeedback(data.message || 'Failed to send email.');
      } else {
        setSendFeedback(`Sent successfully to ${recipientEmail} as MiEstate!`);
        setMessages((prev) => [
          ...prev,
          {
            role: 'ai',
            text: `Done! Official MiEstate email has been delivered to ${recipientName} (${recipientEmail}).`,
          },
        ]);
      }
    } catch (err) {
      setSendFeedback('Network error while sending email.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#102A43] flex items-center gap-2">
          <Bot className="w-7 h-7 text-[#13865D]" />
          MiEstate AI Email Operator
        </h1>
        <p className="text-sm text-slate-500">
          Tell the AI operator the user’s details and property availability to send official feedback emails from MiEstate.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: AI Operator Chat & Instruction Form */}
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="bg-[#102A43] px-5 py-3.5 text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#13865D]" />
            <span className="text-sm font-bold">MiEstate Operator Assistant</span>
          </div>

          <div className="p-4 space-y-3 max-h-64 overflow-y-auto bg-slate-50 border-b border-slate-200">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-xl px-4 py-2.5 text-sm ${
                  m.role === 'ai'
                    ? 'bg-white border border-slate-200 text-[#102A43]'
                    : 'bg-[#174A8B] text-white ml-8'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <form onSubmit={handleGenerateEmail} className="p-5 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  User’s Name
                </label>
                <input
                  type="text"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="e.g. Chinedu Okafor"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  User’s Email
                </label>
                <input
                  type="email"
                  required
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="e.g. user@gmail.com"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Listing / Property Name
              </label>
              <input
                type="text"
                required
                value={listingTitle}
                onChange={(e) => setListingTitle(e.target.value)}
                placeholder="e.g. sunset Waterfall Island"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Availability Decision
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAvailability('Available')}
                  className={`rounded-xl py-2 text-xs font-bold border transition ${
                    availability === 'Available'
                      ? 'bg-[#13865D] text-white border-[#13865D]'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  Available
                </button>
                <button
                  type="button"
                  onClick={() => setAvailability('Unavailable')}
                  className={`rounded-xl py-2 text-xs font-bold border transition ${
                    availability === 'Unavailable'
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  Not Available
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Tell the AI Any Extra Note (Optional)
              </label>
              <textarea
                rows={2}
                value={adminInstruction}
                onChange={(e) => setAdminInstruction(e.target.value)}
                placeholder="e.g. Inspection is open tomorrow by 11 AM, or unit was just rented out today..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#174A8B] py-2.5 text-sm font-bold text-white hover:bg-[#102A43] transition"
            >
              Generate MiEstate Email
            </button>
          </form>
        </div>

        {/* Right: Official Email Preview & Send as MiEstate */}
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-[#13865D]" />
                <h2 className="text-base font-extrabold text-[#102A43]">
                  Official Email Preview (From: MiEstate)
                </h2>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-[#102A43]">
                Sender: MiEstate
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  To
                </label>
                <input
                  type="text"
                  readOnly
                  value={recipientEmail ? `${recipientName} <${recipientEmail}>` : ''}
                  placeholder="Recipient email will appear here"
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm text-slate-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  value={draftSubject}
                  onChange={(e) => setDraftSubject(e.target.value)}
                  placeholder="Generated subject line..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#102A43]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Email Message
                </label>
                <textarea
                  rows={10}
                  value={draftBody}
                  onChange={(e) => setDraftBody(e.target.value)}
                  placeholder="Click 'Generate MiEstate Email' on the left to draft the official message..."
                  className="w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-800 leading-relaxed"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            {sendFeedback && (
              <p className="mb-3 flex items-center gap-1.5 text-xs font-bold text-[#13865D]">
                <CheckCircle2 className="w-4 h-4" />
                {sendFeedback}
              </p>
            )}

            <button
              type="button"
              disabled={!draftBody || sending}
              onClick={handleSendEmail}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#13865D] py-3 text-sm font-bold text-white hover:opacity-95 disabled:opacity-50 transition"
            >
              <Send className="w-4 h-4" />
              {sending ? 'Sending as MiEstate...' : 'Send Email as MiEstate'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}