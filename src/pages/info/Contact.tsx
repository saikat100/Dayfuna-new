import { Mail } from 'lucide-react'
import { InfoPage } from '@/components/common/InfoPage'
import { PaintedFrame } from '@/components/frame/PaintedFrame'

export default function Contact() {
  return (
    <InfoPage title="Contact us" intro="The quickest way to reach the Dayfuna team is by email.">
      <PaintedFrame paint="marigold" tilt={-0.4} bodyClassName="p-6 sm:p-8" className="mb-10 max-w-md">
        <div className="relative z-[1] flex items-start gap-4">
          <span className="w-11 h-11 rounded-full bg-teal-800 text-marigold-300 flex items-center justify-center flex-shrink-0">
            <Mail className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-lg font-bold text-teal-900">Email support</p>
            <a
              href="mailto:support@dayfuna.com"
              className="inline-block mt-1 text-lg font-bold text-teal-800 underline underline-offset-4 decoration-marigold-500 decoration-2 break-all"
            >
              support@dayfuna.com
            </a>
          </div>
        </div>
      </PaintedFrame>

      <h2>What to include</h2>
      <p>To help us answer faster, tell us:</p>
      <ul>
        <li>the email address on your Dayfuna account;</li>
        <li>the listing or booking you are asking about, and its title or booking number;</li>
        <li>what you expected to happen and what happened instead.</li>
      </ul>

      <h2>About replies</h2>
      <p>
        We read every message. We do not publish a guaranteed response time. There is no contact form on this
        page, so nothing you type here is sent anywhere: use the email link above.
      </p>

      <h2>Questions about a booking</h2>
      <p>
        For details of a stay or trip, such as arrival, location or what is included, message the host or agency
        from the booking page in your dashboard. They know the listing best.
      </p>
    </InfoPage>
  )
}
