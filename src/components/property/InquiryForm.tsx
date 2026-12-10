'use client';

import { CheckCircle2, Send } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { createInquiry } from '@/services/inquiries/inquiries.service';

interface InquiryFormProps {
  propertyId?: string;
  preferredProperty?: string;
  heading?: string;
  subheading?: string;
}

export function InquiryForm({
  propertyId,
  preferredProperty,
  heading = 'Schedule a Private Viewing',
  subheading = 'Speak directly with our senior property advisors.',
}: InquiryFormProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferred, setPreferred] = useState(preferredProperty ?? '');
  const [visitDate, setVisitDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (phone.trim().length < 6) {
      setError('Please enter a valid contact phone number.');
      return;
    }

    setSubmitting(true);
    try {
      await createInquiry({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        propertyId,
        preferredProperty: preferred.trim() || undefined,
        visitDate: visitDate || undefined,
        message: message.trim() || undefined,
      });
      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
      setVisitDate('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your inquiry right now. Please contact us via WhatsApp or phone.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-sm border border-emerald-700/30 bg-emerald-950/5 p-6 text-center space-y-3">
        <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-700" />
        <h3 className="font-editorial text-xl text-obsidian">Inquiry Received</h3>
        <p className="text-sm text-stone-text">
          Thank you for your interest. Our private client concierge will contact you shortly.
        </p>
        <Button type="button" variant="outline" size="sm" onClick={() => setSubmitted(false)}>
          Send Another Request
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-sm border border-stone-border bg-white p-6"
    >
      <div className="space-y-1 border-b border-stone-border pb-4">
        <h3 className="font-editorial text-2xl text-obsidian">{heading}</h3>
        <p className="text-xs text-stone-text">{subheading}</p>
      </div>

      {error ? (
        <div className="rounded-sm border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          {error}
        </div>
      ) : null}

      <Input
        label="Full Name *"
        name="name"
        placeholder="e.g. Tariq Mahmood"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <Input
        label="Phone Number *"
        name="phone"
        type="tel"
        placeholder="+880 17XX-XXXXXX"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        required
      />
      <Input
        label="Email (Optional)"
        name="email"
        type="email"
        placeholder="name@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      {!propertyId ? (
        <Input
          label="Preferred Project"
          name="preferredProperty"
          placeholder="e.g. The Aurelia Crest — Gulshan North"
          value={preferred}
          onChange={(e) => setPreferred(e.target.value)}
        />
      ) : null}
      <Input
        label="Preferred Visit Date"
        name="visitDate"
        type="date"
        value={visitDate}
        onChange={(e) => setVisitDate(e.target.value)}
      />
      <Textarea
        label="Message"
        name="message"
        rows={3}
        placeholder="Share your preferred unit size, floor preference, or questions..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
      <Button type="submit" size="lg" isLoading={submitting} className="w-full">
        <Send className="h-4 w-4" />
        Request Private Consultation
      </Button>
    </form>
  );
}
