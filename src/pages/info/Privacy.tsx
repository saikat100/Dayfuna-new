import { InfoPage } from '@/components/common/InfoPage'

export default function Privacy() {
  return (
    <InfoPage
      title="Privacy Policy"
      notice="Draft: this text is pending legal review and may change before it is final."
    >
      <h2>Who we are</h2>
      <p>
        Dayfuna (dayfuna.com) is a marketplace for stays and travel. This policy describes what information we
        handle when you use the site as a guest, a host or agency, or a visitor.
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li>Account details: your name, email address, password (stored hashed), role and optional phone number and profile photo.</li>
        <li>Host and agency details: business name, description, logo, contact details and verification status.</li>
        <li>Booking details: the listing, dates and notes you submit, booking status and payment records such as method and status.</li>
        <li>Messages and documents you send to a host or agency through a booking.</li>
        <li>Reviews you write and replies hosts post.</li>
        <li>Technical data needed to run the site, such as sign-in tokens kept in your browser storage.</li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To create and secure your account and sign you in.</li>
        <li>To process booking requests and show them to the relevant host or agency.</li>
        <li>To let guests and hosts message each other about a booking.</li>
        <li>To show listings, hosts and reviews on the public site.</li>
        <li>To send notifications about your account and bookings, and to respond to support requests.</li>
        <li>To review hosts and agencies and keep the marketplace safe.</li>
      </ul>

      <h2>Who can see it</h2>
      <p>
        Hosts and agencies see the details of bookings made with them and the messages in those bookings.
        Reviews, listings and host profiles are public. Our administrators can access account and booking data
        to operate the platform. We do not sell your personal information.
      </p>

      <h2>Retention and your choices</h2>
      <p>
        We keep account and booking records while your account is active and as needed to run the service and
        meet our obligations. You can update your profile details in your dashboard. To ask for a copy of your
        data, a correction or deletion of your account, email{' '}
        <a href="mailto:support@dayfuna.com">support@dayfuna.com</a>.
      </p>

      <h2>Security</h2>
      <p>
        We take reasonable steps to protect your information, but no online service can promise perfect
        security. Choose a strong password and do not share it.
      </p>

      <h2>Changes and contact</h2>
      <p>
        We may update this policy and will change the text on this page when we do. Questions: {' '}
        <a href="mailto:support@dayfuna.com">support@dayfuna.com</a>.
      </p>
    </InfoPage>
  )
}
