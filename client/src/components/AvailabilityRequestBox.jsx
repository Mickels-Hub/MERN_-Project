import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import GuestActionRedirectModal from './GuestActionRedirectModal';
import { CheckCircle2, Mail, Phone, Send, X } from 'lucide-react';

export default function AvailabilityRequestBox({ listingId, listingTitle }) {
  const { currentUser } = useSelector((state) => state.user);

  const [isOpen, setIsOpen] = useState(false);
  const [contactTab, setContactTab] = useState('email'); // 'email' | 'phone'
  const [name, setName] = useState(currentUser?.username || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/availability/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listingId,
          listingTitle,
          name,
          preferredContact: contactTab,
          email: contactTab === 'email' ? email : '',
          phone: contactTab === 'phone' ? phone : '',
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Could not submit request.');
      } else {
        setSubmitted(true);
        setMessage('');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };
   const handleOpenRequest = () => {
  if (!currentUser) {
    setGuestModalOpen(true);
    return;
  }
  setIsOpen(true);
  setSubmitted(false);
  setError('');
};

  
  return (
    <div className="my-0">
      <div className="my-0 py-0 flex flex-wrap items-center justify-start gap-3">
        <span className="text-sm font-medium text-[#102A43]">
          Request for Availability before payment
        </span>
        <button
          type="button"
          onClick={handleOpenRequest}
          className="rounded-lg bg-[#174A8B] px-4 py-1 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#102A43] transition cursor-pointer"
        >
          Request
        </button>
      </div>

      {/* Guest Notice + Auto Redirect to Homepage */}
      <GuestActionRedirectModal
        isOpen={guestModalOpen}
        actionName="request property availability"
        onClose={() => setGuestModalOpen(false)}
        redirectTo="/sign-up"
        seconds={3}
      />

      {/* Popup Card */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#102A43]">
                  Request Property Availability
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 truncate max-w-xs">
                  {listingTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitted ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="w-12 h-12 text-[#13865D] mx-auto mb-3" />
                <h4 className="text-base font-bold text-[#102A43]">
                  Availability Request Sent!
                </h4>
                <p className="text-sm text-slate-600 mt-1">
                  MiEstate has received your inquiry and will confirm availability via your chosen contact method.
                </p>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="mt-5 rounded-xl bg-[#13865D] px-6 py-2.5 text-sm font-bold text-white hover:opacity-95"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                {/* Name Field */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#13865D] focus:outline-none"
                  />
                </div>

                {/* Contact Method Selector Tabs (Email Address OR Phone Number) */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5">
                    How should we reply to you?
                  </label>
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => setContactTab('email')}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                        contactTab === 'email'
                          ? 'bg-[#102A43] text-white shadow-sm'
                          : 'text-slate-600 hover:text-[#102A43]'
                      }`}
                    >
                      <Mail className="w-3.5 h-3.5" />
                      Email Address
                    </button>
                    <button
                      type="button"
                      onClick={() => setContactTab('phone')}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                        contactTab === 'phone'
                          ? 'bg-[#102A43] text-white shadow-sm'
                          : 'text-slate-600 hover:text-[#102A43]'
                      }`}
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Phone Number
                    </button>
                  </div>

                  {contactTab === 'email' ? (
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email address (e.g. you@gmail.com)"
                      className="mt-2.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#13865D] focus:outline-none"
                    />
                  ) : (
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Enter your phone / WhatsApp number"
                      className="mt-2.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#13865D] focus:outline-none"
                    />
                  )}
                </div>

                {/* Message Box */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1">
                    Your Availability Message
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ask if this property is still available, your preferred move-in date, or any question..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#13865D] focus:outline-none"
                  />
                </div>

                {error && (
                  <p className="text-xs font-semibold text-red-600">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#13865D] py-3 text-sm font-bold text-white hover:opacity-95 disabled:opacity-60 transition"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Sending Request...' : 'Submit Availability Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}