import { Route, Routes } from 'react-router-dom'
import PublicLayout from './layouts/PublicLayout.jsx'
import Home from './pages/Home.jsx'
import Emergency from './pages/Emergency.jsx'
import Privacy from './pages/Privacy.jsx'
import AdminApp from './pages/admin/AdminApp.jsx'
import Assistant from './pages/Assistant.jsx'
import Opportunities from './pages/Opportunities.jsx'
import Feedback from './pages/Feedback.jsx'
import ComingSoon from './pages/ComingSoon.jsx'
import ContentList from './components/content/ContentList.jsx'
import ArticlePage from './components/content/ArticlePage.jsx'

const SOON = [
  ['about', 'About', 'About this platform.', 'The about text is waiting for final wording.'],
]

const SECTIONS = [
  ['rights', 'legal', 'Know your rights', 'Women’s rights under Ghanaian law, explained simply.', '← All rights guides', 'ink'],
  ['health', 'health', 'Health and wellness', 'Women’s health information from trusted sources.', '← All health guides', 'forest'],
  ['safety', 'safety', 'Safety education', 'How to recognise abuse and harassment, and where to find help.', '← All safety guides', 'gold'],
  ['resources', 'guide', 'Resources', 'Guides, articles and official links.', '← All resources', 'sage'],
]

export default function App() {
  return (
    <Routes>
      <Route path="admin/*" element={<AdminApp />} />
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="emergency" element={<Emergency />} />
        <Route path="assistant" element={<Assistant />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="opportunities" element={<Opportunities />} />
        <Route path="feedback" element={<Feedback />} />
        {SECTIONS.map(([path, kind, title, intro, back, tone]) => [
          <Route key={path} path={path} element={<ContentList kind={kind} base={`/${path}`} title={title} intro={intro} tone={tone} />} />,
          <Route key={`${path}/:slug`} path={`${path}/:slug`} element={<ArticlePage kind={kind} base={`/${path}`} backLabel={back} tone={tone} />} />,
        ])}
        {SOON.map(([path, title, text, expected]) => (
          <Route key={path} path={path} element={<ComingSoon title={title} text={text} expected={expected} />} />
        ))}
        <Route path="*" element={<ComingSoon title="Page not found" text="That page does not exist." expected="" />} />
      </Route>
    </Routes>
  )
}
