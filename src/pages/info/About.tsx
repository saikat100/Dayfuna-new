import { Link } from 'react-router-dom'
import { InfoPage } from '@/components/common/InfoPage'

export default function About() {
  return (
    <InfoPage
      title="About Dayfuna"
      intro="A marketplace for stays and trips, with hosts and agencies in one place."
    >
      <h2>What Dayfuna is</h2>
      <p>
        Dayfuna is an online marketplace where guests find and book apartments, houses, hotels and travel
        packages. Listings come from individual hosts and from agencies and hotels, and each one has its own
        page with a description, a price and the host behind it.
      </p>

      <h2>How it works for guests</h2>
      <p>
        You browse or search the listings, open one you like and send a booking request. You can then message
        the host about the details from your dashboard, follow the status of your booking and, once it is
        complete, leave a review. Chat and reviews are tied to a real booking.
      </p>

      <h2>How it works for hosts and agencies</h2>
      <p>
        Hosts and agencies create an account, add their listings with photos and prices, and manage incoming
        bookings, guest messages and reviews from a provider dashboard. Our team checks hosts and agencies
        before marking them as verified.
      </p>

      <h2>What is not available yet</h2>
      <p>
        Hosts confirm each booking request themselves. Dayfuna does not take payment online and does not
        refund automatically. Payment and cancellation are agreed with the host. We would rather tell you that
        plainly than pretend otherwise.
      </p>

      <h2>Get in touch</h2>
      <p>
        Questions, feedback or want to list with us? See the <Link to="/contact">contact page</Link>, or{' '}
        <Link to="/register">create an account</Link>.
      </p>
    </InfoPage>
  )
}
