import { HashRouter, Route, Routes } from 'react-router-dom'
import './lib/prism'
import { ThemeProvider } from './components/theme'
import { ProgressProvider } from './store/progress'
import { TutorProvider } from './components/Tutor'
import { Layout } from './components/Layout'
import { Today } from './pages/Today'
import { Roadmap } from './pages/Roadmap'
import { UnitPage } from './pages/UnitPage'
import { ProblemPage } from './pages/ProblemPage'
import { ProblemsPage } from './pages/ProblemsPage'
import { ListsPage } from './pages/ListsPage'
import { ReviewPage } from './pages/ReviewPage'
import { MockPage } from './pages/MockPage'
import { CheatSheet } from './pages/CheatSheet'
import { Glossary } from './pages/Glossary'
import { ProgressPage } from './pages/ProgressPage'

export default function App() {
  return (
    <ThemeProvider>
      <ProgressProvider>
        <HashRouter>
          <TutorProvider>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Today />} />
                <Route path="roadmap" element={<Roadmap />} />
                <Route path="units/:id" element={<UnitPage />} />
                <Route path="problems" element={<ProblemsPage />} />
                <Route path="problems/:id" element={<ProblemPage />} />
                <Route path="lists" element={<ListsPage />} />
                <Route path="review" element={<ReviewPage />} />
                <Route path="mock" element={<MockPage />} />
                <Route path="mock/:id" element={<ProblemPage mock />} />
                <Route path="cheatsheet" element={<CheatSheet />} />
                <Route path="glossary" element={<Glossary />} />
                <Route path="progress" element={<ProgressPage />} />
                <Route
                  path="*"
                  element={
                    <div className="head">
                      <h1>Not found</h1>
                      <p className="lede">That page does not exist. Use the roadmap.</p>
                    </div>
                  }
                />
              </Route>
            </Routes>
          </TutorProvider>
        </HashRouter>
      </ProgressProvider>
    </ThemeProvider>
  )
}
