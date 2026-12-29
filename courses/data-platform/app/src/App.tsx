import { HashRouter, Route, Routes } from 'react-router-dom'
import { TutorProvider } from './components/Tutor'
import { Tips } from './components/Tips'
import './lib/prism'
import { ThemeProvider } from './components/theme'
import { ProgressProvider } from './store/progress'
import { Layout } from './components/Layout'
import { Today } from './pages/Today'
import { Progress } from './pages/Progress'
import { Roadmap } from './pages/Roadmap'
import { TechMap } from './pages/TechMap'
import { LessonsPage } from './pages/Lessons'
import { LessonPage } from './pages/Lesson'
import { LabsPage } from './pages/Labs'
import { LabPage } from './pages/LabPage'
import { SqlLab } from './pages/SqlLab'
import { ChallengesPage } from './pages/Challenges'
import { ChallengePage } from './pages/ChallengePage'
import { TicketList } from './pages/TicketList'
import { TicketPage } from './pages/TicketPage'
import { InterviewPage } from './pages/Interview'
import { GlossaryPage } from './pages/Glossary'
import { NotesPage } from './pages/NotesPage'
import { NotFound } from './pages/NotFound'

export default function App() {
  return (
    <ThemeProvider>
      <ProgressProvider>
        <HashRouter>
          <TutorProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Today />} />
              <Route path="progress" element={<Progress />} />
              <Route path="roadmap" element={<Roadmap />} />
              <Route path="tech" element={<TechMap />} />
              <Route path="lessons" element={<LessonsPage />} />
              <Route path="lessons/:id" element={<LessonPage />} />
              <Route path="labs" element={<LabsPage />} />
              <Route path="labs/sql" element={<SqlLab />} />
              <Route path="labs/:id" element={<LabPage />} />
              <Route path="challenges" element={<ChallengesPage />} />
              <Route path="challenges/:id" element={<ChallengePage />} />
              <Route path="design" element={<TicketList kind="challenge" />} />
              <Route path="design/:id" element={<TicketPage />} />
              <Route path="simulator" element={<TicketList kind="work" />} />
              <Route path="simulator/:id" element={<TicketPage />} />
              <Route path="interview" element={<InterviewPage />} />
              <Route path="glossary" element={<GlossaryPage />} />
              <Route path="notes" element={<NotesPage />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
          <Tips />
          </TutorProvider>
        </HashRouter>
      </ProgressProvider>
    </ThemeProvider>
  )
}
