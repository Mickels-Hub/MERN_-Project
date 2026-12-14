import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Mail, Phone, RefreshCw } from 'lucide-react';

export default function AdminAvailabilityRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/availability/admin/all');
      const data = await res.json();
      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch availability requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await fetch(`/api/availability/admin/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setRequests((prev) =>
          prev.map((item) =>
            item._id === id ? { ...item, status: newStatus } : item
          )
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openInAiOperator = (req) => {
    navigate('/admin/ai-email-operator', {
      state: {
        requestId: req._id,
        name: req.name,
        email: req.email,
        phone: req.phone,
        listingTitle: req.listingTitle,
        userMessage: req.message,
      },
    });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#102A43]">
            Availability Requests
          </h1>
          <p className="text-sm text-slate-500">
            Pre-payment property availability inquiries submitted by users.
          </p>
        </div>
        <button
          onClick={fetchRequests}
          className="flex items-center gap-2 rounded-xl bg-[#102A43] px-4 py-2 text-xs font-bold text-white hover:bg-[#174A8B]"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading requests...</p>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center border border-slate-200">
          <p className="font-semibold text-[#102A43]">
            No availability requests yet.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => (
            <div
              key={req._id}
              className="rounded-2xl bg-white p-5 border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-extrabold text-[#102A43]">
                    {req.name}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      req.status === 'Available'
                        ? 'bg-emerald-100 text-[#13865D]'
                        : req.status === 'Unavailable'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {req.status}
                  </span>
                  {req.emailSent && (
                    <span className="rounded-full bg-blue-100 text-[#174A8B] px-2.5 py-0.5 text-xs font-bold">
                      Email Replied
                    </span>
                  )}
                </div>

                <p className="text-xs font-semibold text-[#174A8B]">
                  Listing: {req.listingTitle}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                  {req.preferredContact === 'email' ? (
                    <span className="flex items-center gap-1 font-medium">
                      <Mail className="w-3.5 h-3.5 text-[#13865D]" />
                      Chosen Contact (Email): <strong>{req.email}</strong>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 font-medium">
                      <Phone className="w-3.5 h-3.5 text-[#13865D]" />
                      Chosen Contact (Phone): <strong>{req.phone}</strong>
                    </span>
                  )}
                  <span>
                    {new Date(req.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="mt-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-700 border border-slate-100">
                  "{req.message}"
                </div>
              </div>

              <div className="flex flex-wrap lg:flex-col items-stretch gap-2 min-w-[190px]">
                <select
                  value={req.status}
                  onChange={(e) => handleStatusChange(req._id, e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-[#102A43]"
                >
                  <option value="Pending">Mark: Pending</option>
                  <option value="Available">Mark: Available</option>
                  <option value="Unavailable">Mark: Unavailable</option>
                </select>

                <button
                  onClick={() => openInAiOperator(req)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-[#13865D] px-3.5 py-2.5 text-xs font-bold text-white hover:opacity-95 transition"
                >
                  <Bot className="w-4 h-4" />
                  Reply with AI Operator
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}