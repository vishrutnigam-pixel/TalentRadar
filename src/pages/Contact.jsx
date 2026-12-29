import React, { useState } from 'react';
import { useAuth } from '@clerk/react';
import { IconCheckBadge } from '../components/Icons';
import { apiRequest } from '../lib/api';

const Contact = () => {
  const { getToken, isSignedIn } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    topic: 'Academy Verification Request',
    message: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const token = isSignedIn ? await getToken() : undefined;
      await apiRequest('/api/contact', {
        method: 'POST',
        body: form,
        token,
      });
      setSubmitted(true);
      setForm({
        name: '',
        email: '',
        topic: 'Academy Verification Request',
        message: '',
      });
    } catch (err) {
      setError(err.message || 'Could not send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <header className="pb-6 mb-8 border-b border-[#E2E0D8]">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0F5132] mb-2">
          Contact
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#14171A] leading-none">
          Get in touch
        </h1>
        <p className="text-sm text-[#525860] mt-2">
          Questions about academy verification, scout access, or updating an athlete profile?
        </p>
      </header>

      {submitted ? (
        <div className="bg-white border border-[#E2E0D8] rounded-xl p-8 text-center">
          <div className="w-11 h-11 rounded-full bg-[#E8F3EC] text-[#0F5132] flex items-center justify-center mx-auto mb-3">
            <IconCheckBadge size={22} />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#14171A]">Message saved</h2>
          <p className="text-sm text-[#525860] mt-1.5">
            Thanks for reaching out. Your message has been logged in our database and we usually
            respond within one business day.
          </p>
          <button
            onClick={() => setSubmitted(false)}
            className="mt-5 text-xs font-semibold text-[#0F5132] hover:underline cursor-pointer"
          >
            Send another message
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E2E0D8] rounded-xl p-6 sm:p-8 space-y-5"
        >
          {error && (
            <div className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#525860] mb-1.5">Your Name</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0F5132]"
                placeholder="Full name"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#525860] mb-1.5">Email</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0F5132]"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#525860] mb-1.5">Topic</label>
            <select
              value={form.topic}
              onChange={(e) => setForm((f) => ({ ...f, topic: e.target.value }))}
              className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0F5132] cursor-pointer"
            >
              <option>Academy Verification Request</option>
              <option>Scout Account Access</option>
              <option>Profile Update or Support</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#525860] mb-1.5">Message</label>
            <textarea
              required
              rows="5"
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0F5132]"
              placeholder="How can we help?"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#0F5132] hover:bg-[#0B3D25] disabled:opacity-60 text-white font-semibold py-3 rounded-lg text-sm transition-colors cursor-pointer"
          >
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      )}
    </main>
  );
};

export default Contact;
