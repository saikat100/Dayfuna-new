import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { InfoPage } from '@/components/common/InfoPage'

const FAQS: { q: string; a: React.ReactNode }[] = [
  {
    q: 'How do I book a stay or trip?',
    a: (
      <>
        Find a listing under <Link to="/services">Listings</Link>, open it and send a booking request from the
        listing page. You need a guest account to book. After that you can follow the booking status and message
        the host from your dashboard.
      </>
    ),
  },
  {
    q: 'Is my booking confirmed straight away?',
    a: 'Not necessarily. A new booking starts as pending. The host or agency reviews it and confirms or declines it. The status on your booking page always shows where it stands, in words.',
  },
  {
    q: 'How do I pay?',
    a: 'The booking page records the payment method and payment status for each booking. The method you use is agreed with the host or agency through the booking. Never pay outside the arrangements shown in your booking, and never send payment to anyone who contacts you outside Dayfuna.',
  },
  {
    q: 'Can I cancel a booking?',
    a: 'Cancellation and refund terms are set by each host or agency, so check the listing and ask the host in the booking chat before you commit. Booking statuses on Dayfuna include cancelled and refunded, so the outcome is visible on your booking page.',
  },
  {
    q: 'What does "verified" mean on a host or agency?',
    a: 'Verified means our team has reviewed the host or agency account and marked it as verified. It is a check on the account, not a guarantee about any individual stay, so read the description and reviews as well.',
  },
  {
    q: 'Who can leave a review?',
    a: 'Reviews are tied to bookings. Guests can review a stay or trip after it is completed, and hosts can reply to the reviews they receive.',
  },
  {
    q: 'How do I list my place or travel package?',
    a: (
      <>
        <Link to="/register">Create an account</Link> and choose the host option. From the provider dashboard you
        can add listings with photos and a price, and manage bookings and guest messages.
      </>
    ),
  },
  {
    q: 'I forgot my password.',
    a: (
      <>
        Use <Link to="/forgot-password">Forgot password</Link> on the sign-in page and follow the email we send.
      </>
    ),
  },
  {
    q: 'Something went wrong. Who do I contact?',
    a: (
      <>
        Email <a href="mailto:support@dayfuna.com">support@dayfuna.com</a>. See the <Link to="/contact">contact
        page</Link> for what to include.
      </>
    ),
  },
]

export default function FAQ() {
  return (
    <InfoPage title="Frequently asked questions" intro="Plain answers about booking a stay or trip on Dayfuna.">
      <div className="divide-y divide-teal-900/15 border-y border-teal-900/15">
        {FAQS.map(({ q, a }) => (
          <details key={q} className="group py-1">
            <summary className="flex items-center justify-between gap-4 min-h-11 py-3 cursor-pointer list-none font-display text-lg font-bold text-teal-900 [&::-webkit-details-marker]:hidden">
              {q}
              <ChevronDown className="w-5 h-5 flex-shrink-0 text-magenta-600 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
            </summary>
            <div className="pb-4 pr-8 text-slate-800 leading-relaxed">{a}</div>
          </details>
        ))}
      </div>
    </InfoPage>
  )
}
