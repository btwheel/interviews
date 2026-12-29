import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { StoreProvider } from './lib/store'
import { WordProvider } from './components/WordPopup'
import { TutorProvider } from './components/Tutor'
import { ThemeProvider } from './components/theme'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <ThemeProvider>
        <StoreProvider>
          <TutorProvider>
            <WordProvider>
              <App />
            </WordProvider>
          </TutorProvider>
        </StoreProvider>
      </ThemeProvider>
    </HashRouter>
  </StrictMode>,
)
