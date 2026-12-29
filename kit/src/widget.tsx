import { createRoot } from 'react-dom/client'
import { Tutor } from './components/Tutor'
import { t } from './i18n'

const host = document.body.appendChild(document.createElement('div'))
const starters = [
  t('Ask me one question from this page'),
  t('What do they really test here?'),
  t('How do I answer without experience?'),
]
createRoot(host).render(<Tutor workspace="site" starters={starters} />)
