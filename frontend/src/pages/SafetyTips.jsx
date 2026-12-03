import { Link } from 'react-router-dom'
import { telHref } from '../services/api.js'

// Content from the "Safety Tips for Women and Girls" text. Numbers are written as [[112]] and become call links.
const SECTIONS = [
  { id: 'danger', title: 'If you are in immediate danger', blocks: [
    { p: 'Your first priority is to get to safety. Do not worry about collecting belongings or evidence if doing so could put you at greater risk.' },
    { ol: [
      'Move away from the person threatening or hurting you, if you can.',
      'Go somewhere safer, such as a trusted neighbour’s home, a busy shop, a police station or another public place.',
      'Call for help. In Ghana, dial [[112]] for emergencies. You can also contact the police on [[191]] or [[18555]].',
      'If you are experiencing domestic or sexual violence, contact DOVVSU on [[055-100-0900]].',
      'Tell someone you trust what is happening. Ask them to stay with you or help you contact the authorities.',
      'If you are injured, seek medical care immediately.',
    ] },
    { p: 'If you cannot speak safely, try to get the attention of someone nearby who can call for help.' },
  ] },
  { id: 'travel', title: 'Staying safer when travelling', blocks: [
    { p: 'Whether you are walking, using public transport or travelling at night, consider these precautions:' },
    { ul: [
      'When possible, use familiar routes and transport services you trust.',
      'Let someone you trust know where you are going, especially when travelling a long distance or late at night.',
      'Keep your phone charged and have important contacts saved.',
      'If you feel uncomfortable with a driver, passenger or stranger, move towards other people or a public place when it is safe.',
      'Avoid sharing your live location or travel plans publicly on social media.',
      'If someone follows you, do not go straight home if that would reveal where you live. Move towards a busy, safer place and seek help.',
      'If you feel threatened in a vehicle, ask to stop at a busy public place rather than an isolated location.',
    ] },
    { p: 'You do not have to be polite to someone who makes you feel unsafe. Your safety comes first.' },
  ] },
  { id: 'home', title: 'Staying safer at home and in relationships', blocks: [
    { p: 'Abuse can happen in dating relationships, marriages, family homes and other living arrangements. It is not always physical.' },
    { h: 'Pay attention if someone:' },
    { ul: [
      'Hits, pushes, kicks or threatens to hurt you.',
      'Forces you to have sex or touches you without consent.',
      'Constantly insults, humiliates or frightens you.',
      'Controls your money, prevents you from working or takes your earnings.',
      'Stops you from seeing friends or family.',
      'Monitors your phone, movements or conversations.',
      'Threatens to harm you, your children, your family or themselves to control you.',
    ] },
    { h: 'Steps you can take:' },
    { ol: [
      'Talk to someone you trust about what is happening, if it is safe.',
      'Think about where you could go if you needed to leave quickly.',
      'Identify a trusted person you can contact in an emergency.',
      'Keep important items, such as identification documents, medication, keys and essential phone numbers, somewhere accessible if it is safe to do so.',
      'If you believe violence may happen, avoid confronting the person alone. Focus on getting to a safer place.',
      'Contact DOVVSU or a support organisation for guidance.',
    ] },
    { p: 'You do not have to wait until someone seriously injures you before seeking help.' },
  ] },
  { id: 'online', title: 'Staying safer online', blocks: [
    { p: 'Online abuse can include threats, sexual harassment, stalking, blackmail and sharing private pictures without permission.' },
    { h: 'Protect your digital privacy:' },
    { ul: [
      'Use strong passwords that other people cannot easily guess.',
      'Do not share passwords, verification codes or banking details with anyone.',
      'Review who can see your social media posts, photos and location.',
      'Be careful about sharing your home address, school, workplace or daily routine online.',
      'Do not feel pressured to send intimate pictures or videos.',
      'Be cautious when meeting someone you first encountered online. Choose a public place and tell someone you trust where you are going.',
      'Block and report accounts that threaten, harass or repeatedly contact you.',
    ] },
    { h: 'If someone threatens to share your private pictures:' },
    { ol: [
      'Do not blame yourself.',
      'Do not send more pictures or personal information.',
      'If it is safe, save screenshots, messages, usernames and links.',
      'Do not forward intimate images to other people as evidence.',
      'Report the account to the platform.',
      'Seek help from the police or DOVVSU if you are being threatened, blackmailed or harassed.',
    ] },
    { p: 'If you think someone is monitoring your phone, use a safer device to seek help if possible. Changing passwords or deleting messages may alert the person, so consider your safety before making changes.' },
  ] },
  { id: 'school-work', title: 'Staying safe at school, work and in public places', blocks: [
    { p: 'You have the right to learn, work and participate in public life without sexual harassment or intimidation.' },
    { h: 'Take action if someone:' },
    { ul: [
      'Makes unwanted sexual comments or gestures.',
      'Touches you without permission.',
      'Pressures you for sex in exchange for grades, employment, promotion or other benefits.',
      'Threatens you because you rejected their advances.',
      'Follows you, repeatedly contacts you or makes you feel unsafe.',
    ] },
    { h: 'What you can do:' },
    { ol: [
      'Move away from the person if you feel unsafe.',
      'Tell a trusted teacher, school counsellor, supervisor, human resources officer or another responsible person.',
      'Write down what happened, including dates, locations and names, if it is safe.',
      'Keep relevant messages or other evidence.',
      'If the person in authority is responsible for the harassment, report to another appropriate authority or seek independent support.',
      'Contact DOVVSU or a legal support organisation if you need help.',
    ] },
    { p: 'You should not have to tolerate harassment to keep your education, job or opportunities.' },
  ] },
  { id: 'girls', title: 'Safety tips for girls and teenagers', blocks: [
    { p: 'No adult, relative, teacher, religious leader, friend or stranger has the right to sexually exploit, threaten or abuse you.' },
    { h: 'Remember:' },
    { ul: [
      'You can say no to unwanted touching, sexual comments or pressure.',
      'You do not owe anyone sexual favours, even if they give you gifts, money, transport or help.',
      'An adult asking you to keep sexual conversations, touching or pictures secret may be putting you at risk.',
      'You can leave a situation that makes you uncomfortable.',
      'You can ask for help even if the person hurting you is someone you know or love.',
      'If someone threatens you or tells you that nobody will believe you, speak to a trusted adult or another safe person.',
    ] },
    { h: 'If you are being hurt or threatened:' },
    { ol: [
      'Tell a trusted adult, such as a teacher, counsellor, relative or health worker.',
      'If the first person does not listen, tell someone else.',
      'Go to a safe place if you can.',
      'Ask the adult to help you contact DOVVSU or the police.',
      'If you are injured or have been sexually assaulted, seek medical care as soon as possible.',
    ] },
    { p: 'You are not in trouble for asking for help. What happened is not your fault.' },
  ] },
  { id: 'plan', title: 'Make a personal safety plan', blocks: [
    { p: 'A safety plan is a simple plan for what you will do if you feel threatened or need to leave an unsafe situation. Think about these questions:' },
    { dl: [
      ['A safe place', 'Where can I go if I need to leave quickly?'],
      ['A trusted person', 'Who can I call when I need help?'],
      ['Emergency contacts', 'Have I saved important numbers somewhere safe?'],
      ['A way to leave', 'How can I get to a safer place?'],
      ['Important items', 'Can I safely access my identification, medication, keys and essential belongings?'],
      ['A signal for help', 'Can I agree on a simple word or message with someone I trust that means I need help?'],
      ['Children or dependants', 'If I care for children or someone else, who can help keep them safe?'],
    ] },
    { p: 'Keep your plan somewhere the person threatening you cannot easily find. If making a plan could put you at risk, seek help from a trusted support person or organisation.' },
  ] },
  { id: 'after', title: 'What to do after violence or sexual assault', blocks: [
    { p: 'You deserve care and support, whether or not you decide to report what happened.' },
    { ol: [
      'Move to a safe place.',
      'Get medical attention as soon as possible, even if you have no visible injuries.',
      'Tell the health worker what happened so they can discuss treatment and support with you.',
      'After sexual assault, ask about emergency contraception and HIV prevention medicine (PEP). These treatments are time-sensitive; seek medical care immediately.',
      'If you may want evidence collected, ask the health worker about a forensic examination. You can ask questions and discuss what you consent to.',
      'If possible, keep relevant clothing or other items in a clean paper bag. Do not put them in plastic.',
      'Consider contacting DOVVSU or someone you trust for support.',
    ] },
    { p: 'If you have already bathed, changed clothes or waited before seeking help, **still go to a hospital**. It is not too late to ask for medical care.' },
  ] },
  { id: 'contacts', title: 'Keep important contacts accessible', blocks: [
    { p: 'In Ghana:' },
    { dl: [
      ['General emergency', '[[112]]'],
      ['Police', '[[191]] or [[18555]]'],
      ['Ambulance', '[[193]]'],
      ['Fire Service', '[[192]]'],
      ['DOVVSU', '[[055-100-0900]]'],
    ] },
    { p: 'Save these numbers in your phone or write them somewhere you can access safely. If a number does not connect, try 112 or go to the nearest police station or health facility.' },
  ] },
]

const REMEMBER = [
  'You deserve to feel safe at home, at school, at work and in public.',
  'You have the right to say no.',
  'You do not have to keep abuse secret.',
  'You can ask for help even if you are unsure what to do next.',
  'You are not responsible for another person’s decision to abuse or harm you.',
]

// Turns **bold** and [[number]] into bold text and call links.
function Rich({ text }) {
  return text.split(/(\*\*[^*]+\*\*|\[\[[^\]]+\]\])/g).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>
    if (part.startsWith('[[')) {
      const n = part.slice(2, -2)
      return <a key={i} href={telHref(n)} className="font-bold underline">{n}</a>
    }
    return part
  })
}

function Block({ b }) {
  if (b.p) return <p className="leading-relaxed"><Rich text={b.p} /></p>
  if (b.h) return <p className="font-bold">{b.h}</p>
  if (b.ul) return <ul className="list-disc space-y-1.5 pl-5">{b.ul.map((t) => <li key={t}><Rich text={t} /></li>)}</ul>
  if (b.ol) return <ol className="list-decimal space-y-1.5 pl-5">{b.ol.map((t) => <li key={t}><Rich text={t} /></li>)}</ol>
  if (b.dl) return (
    <dl className="space-y-2">
      {b.dl.map(([k, v]) => (
        <div key={k}><dt className="font-bold">{k}</dt><dd><Rich text={v} /></dd></div>
      ))}
    </dl>
  )
  return null
}

export default function SafetyTips() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold">Safety tips for women and girls</h1>
      <p className="mt-3 leading-relaxed">Your safety matters. You have the right to move around, study, work, use the internet and live your life without fear, harassment or violence.</p>
      <p className="mt-3 leading-relaxed">These tips can help you recognise danger, make safer choices and know what to do when you need help. <strong>Abuse is never your fault.</strong> The responsibility lies with the person who chooses to harm or threaten you.</p>

      <nav aria-label="On this page" className="mt-6 rounded-lg border border-black/10 p-4">
        <p className="font-bold">On this page</p>
        <ul className="mt-2 space-y-1">
          {SECTIONS.map((s) => <li key={s.id}><a href={`#${s.id}`} className="underline">{s.title}</a></li>)}
        </ul>
      </nav>

      {SECTIONS.map((s) => (
        <section key={s.id} id={s.id} className="mt-10 scroll-mt-20">
          <h2 className="text-2xl font-bold">{s.title}</h2>
          <div className="mt-3 space-y-4">{s.blocks.map((b, i) => <Block key={i} b={b} />)}</div>
        </section>
      ))}

      <section className="mt-10 rounded-lg border border-black/10 p-5">
        <h2 className="text-2xl font-bold">Remember</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">{REMEMBER.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="mt-4 font-bold">You deserve safety, respect and support. You do not have to face abuse alone.</p>
      </section>

      <p className="mt-8"><Link to="/emergency" className="underline">See all emergency contacts</Link></p>
    </div>
  )
}
