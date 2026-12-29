import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ProgressProvider } from './progress'
import { track } from './track'
import { Lab, LabTask } from './pages/Lab'
import { Market } from './pages/Market'
import { ModulePage } from './pages/Module'
import { Overview } from './pages/Overview'
import { SectorPage } from './pages/Sector'
import { SimPage } from './pages/Sim'
import { Sims } from './pages/Sims'
import { Sources } from './pages/Sources'
import { WithAi } from './pages/WithAi'
import { Words } from './pages/Words'
import './index.css'
import './study.css'
import { lang } from './i18n'

document.documentElement.lang = lang
document.title = `${track.title} | Break the Wheel`
document.documentElement.style.setProperty('--track-light', track.accent.light)
document.documentElement.style.setProperty('--track-dark', track.accent.dark)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProgressProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Overview />} />
            {track.market && <Route path="market" element={<Market />} />}
            <Route path="m/:id/:tab?" element={<ModulePage />} />
            <Route path="ai/:id?" element={<WithAi />} />
            <Route path="lab" element={<Lab />} />
            <Route path="lab/:id" element={<LabTask />} />
            <Route path="words" element={<Words />} />
            <Route path="sim" element={<Sims />} />
            <Route path="sim/:id" element={<SimPage />} />
            <Route path="sector" element={<SectorPage />} />
            <Route path="sources" element={<Sources />} />
            <Route path="*" element={<Overview />} />
          </Route>
        </Routes>
      </HashRouter>
    </ProgressProvider>
  </StrictMode>,
)
