import { Link } from 'react-router-dom'
import { InfoPage } from '@/components/common/InfoPage'

export default function Terms() {
  return (
    <InfoPage
      title="Terms of Service"
      notice="Draft: this text is pending legal review and may change before it is final."
    >
      <h2>About these terms</h2>
      <p>
        These terms apply when you use Dayfuna (dayfuna.com) as a guest, a host or agency, or a visitor. By
        creating an account or using the site you agree to them.
      </p>

      <h2>What Dayfuna does</h2>
      <p>
        Dayfuna is a marketplace that lets guests find and book stays and travel packages offered by independent
        hosts and agencies. The host or agency, not Dayfuna, provides the stay or trip. Dayfuna provides the
        platform for listings, booking requests, messages and reviews.
      </p>

      <h2>Accounts</h2>
      <ul>
        <li>Give accurate information and keep your password secure.</li>
        <li>You are responsible for activity under your account.</li>
        <li>We may suspend or remove accounts that break these terms or put others at risk.</li>
        <li>You can delete your account in the app (Account, then Delete account) or by following the steps on the <Link to="/delete-account">delete account page</Link>.</li>
      </ul>

      <h2>Guests</h2>
      <ul>
        <li>A booking is a request that the host or agency accepts or declines. Its status is shown on your booking page.</li>
        <li>Prices are shown in the currency set on the listing. Cancellation, refund and payment terms are set by the host or agency and should be checked before booking.</li>
        <li>Treat hosts, their property and other guests with respect.</li>
      </ul>

      <h2>Hosts and agencies</h2>
      <ul>
        <li>Listings must be accurate and you must be entitled to offer what you list.</li>
        <li>You are responsible for the stay or trip you provide, for honouring confirmed bookings and for any licences or taxes that apply to you.</li>
        <li>Dayfuna may verify accounts and may charge a platform commission, which will be described to hosts and agencies in their dashboard.</li>
      </ul>

      <h2>Content and reviews</h2>
      <p>
        You keep ownership of the content you post, and you give Dayfuna permission to display it on the site
        for the purpose of running the marketplace. Reviews must reflect a real booking and must not be abusive
        or misleading. We may remove content that breaks these terms.
      </p>

      <h2>Content and conduct</h2>
      <p>
        Listings, photos, reviews, messages and documents on Dayfuna are posted by users. You must not post
        content that is illegal, abusive, harassing, hateful, sexually explicit, violent, misleading or spam, or
        that you do not have the right to share. Do not use messages to ask for payment outside the arrangements
        shown in a booking, or to collect other people&rsquo;s personal information.
      </p>
      <ul>
        <li>You can report a message, review, listing or user from inside the Dayfuna app, and block a user so they can no longer message you.</li>
        <li>We may remove content and suspend or close accounts that break these terms, with or without notice where there is a risk to others.</li>
        <li>To report something outside the app, email <a href="mailto:support@dayfuna.com">support@dayfuna.com</a>. Reports are reviewed by the Dayfuna team.</li>
      </ul>

      <h2>Acceptable use</h2>
      <p>
        Do not misuse the site, attempt to access other people&rsquo;s accounts, post unlawful content, or take
        payments or conversations outside the arrangements shown in your booking in order to evade these terms.
      </p>

      <h2>Liability</h2>
      <p>
        Dayfuna is provided as is. To the extent allowed by law, we are not liable for the acts of hosts,
        agencies or guests, or for losses arising from a stay or trip arranged through the platform. Nothing
        here limits rights you have under the law.
      </p>

      <h2>Changes and contact</h2>
      <p>
        We may update these terms and will change the text on this page when we do. Questions:{' '}
        <a href="mailto:support@dayfuna.com">support@dayfuna.com</a>.
      </p>
    </InfoPage>
  )
}
