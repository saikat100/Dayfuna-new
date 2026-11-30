import { InfoPage } from '@/components/common/InfoPage'

export default function Careers() {
  return (
    <InfoPage title="Careers" intro="We do not have open roles listed right now.">
      <h2>Open roles</h2>
      <p>
        There are no open positions at Dayfuna at the moment. When that changes, they will be posted here.
      </p>

      <h2>Write to us anyway</h2>
      <p>
        If you would like to work on a marketplace for stays and trips, you are welcome to email{' '}
        <a href="mailto:support@dayfuna.com?subject=Careers">support@dayfuna.com</a> with a few lines about you
        and the kind of work you do. We cannot promise a reply or a role, but a real person will read it.
      </p>
    </InfoPage>
  )
}
