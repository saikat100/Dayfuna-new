import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import { InfoPage } from '@/components/common/InfoPage'
import { PaintedFrame } from '@/components/frame/PaintedFrame'

export default function DeleteAccount() {
  return (
    <InfoPage
      title="Delete your Dayfuna account"
      intro="How to delete your Dayfuna account and data, in the app or by email."
    >
      <h2>In the Dayfuna app</h2>
      <ol className="list-decimal pl-5 mb-4 space-y-1">
        <li>Open the Dayfuna app and sign in.</li>
        <li>Go to the Account tab and choose <strong>Delete account</strong>.</li>
        <li>Read what will be removed and kept, enter your password and confirm <strong>Delete my account</strong>.</li>
      </ol>
      <p>
        Your account is deleted straight away and you are signed out of every device. You can register again
        with the same email address afterwards.
      </p>

      <h2>Without the app</h2>
      <p>
        If you cannot use the app, email us from the address on your account with the subject
        &ldquo;Delete my account&rdquo;. We check that the request comes from the account owner before we act.
      </p>
      <PaintedFrame paint="marigold" tilt={-0.4} bodyClassName="p-6 sm:p-8" className="mb-10 max-w-md">
        <div className="relative z-[1] flex items-start gap-4">
          <span className="w-11 h-11 rounded-full bg-teal-800 text-marigold-300 flex items-center justify-center flex-shrink-0">
            <Mail className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-lg font-bold text-teal-900">Deletion requests</p>
            <a
              href="mailto:support@dayfuna.com?subject=Delete%20my%20account"
              className="inline-block mt-1 text-lg font-bold text-teal-800 underline underline-offset-4 decoration-marigold-500 decoration-2 break-all"
            >
              support@dayfuna.com
            </a>
          </div>
        </div>
      </PaintedFrame>

      <h2>What is removed</h2>
      <ul>
        <li>Your name is replaced with &ldquo;Deleted user&rdquo; and your email address with a placeholder.</li>
        <li>Your password, phone number, profile photo and any device tokens are removed.</li>
        <li>
          The documents you attached to bookings are unlinked from your account. The files themselves are held
          by our storage provider, so links that were already shared may keep working after your account is deleted.
        </li>
        <li>Your blocked-users list, and the list of people who blocked you, is cleared.</li>
        <li>If you are a host or agency, your profile is anonymised as &ldquo;Deleted host&rdquo;, your contact and licence details are cleared and your listings are taken down.</li>
      </ul>

      <h2>What is kept, and why</h2>
      <ul>
        <li>Bookings, payment records and platform commission records, for accounting and legal obligations and so the other party keeps an accurate record. They no longer carry your personal details.</li>
        <li>Reviews you wrote and chat messages in bookings stay for the other party, shown as from &ldquo;Deleted user&rdquo;.</li>
        <li>Reports filed by or about you stay with our moderators.</li>
        <li>These records are kept for as long as accounting and legal obligations require.</li>
      </ul>

      <h2>Before you delete</h2>
      <p>
        We cannot delete an account that has bookings which are pending, confirmed or in progress and have not
        yet ended. Wait for those stays to finish, or cancel them first (guests can cancel pending bookings; for
        a confirmed booking message the host). Hosts and agencies are also blocked by active bookings on their
        listings. The app explains this on the Delete account screen.
      </p>

      <h2>Questions</h2>
      <p>
        See the <Link to="/privacy">Privacy Policy</Link> or <Link to="/contact">contact us</Link>.
      </p>
    </InfoPage>
  )
}
