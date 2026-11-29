import PageHeader from '../components/layout/PageHeader.jsx'

export default function Privacy() {
  return (
    <>
    <PageHeader tone="forest" title="Privacy" intro="Draft. A professional will review this before the site launches." />
    <div className="mx-auto max-w-3xl px-5 py-6">
      <div className="max-w-prose space-y-6">
        <section><h2 className="text-2xl">What this site does not do</h2>
          <p className="mt-2">You do not need an account. The site has no analytics and no advertising or third-party trackers. It does not ask for your name, phone number or location.</p></section>
        <section><h2 className="text-2xl">What is saved on your device</h2>
          <p className="mt-2">To work without internet, the site saves a copy of its pages and of the organisation list in your browser. Anyone who can use your phone or computer could find these saved files. They do not record who you are, but they show that this site was visited. A private browsing window avoids most of this.</p></section>
        <section><h2 className="text-2xl">What our servers see</h2>
          <p className="mt-2">Like any website, the companies that host this site may keep ordinary technical records, such as the address of the device that connected. We do not use them to identify visitors.</p></section>
        <section><h2 className="text-2xl">Your browsing history</h2>
          <p className="mt-2">Visiting any website can leave a record in your browser history. If someone else may check your device, use a private window and close it afterwards. We cannot promise complete anonymity or security.</p></section>
      </div>
    </div>
    </>
  )
}
