import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { ThemeProvider } from './ThemeProvider'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider defaultBrand="atlas" defaultColorScheme="dark">
      <App />
    </ThemeProvider>
  </StrictMode>,
)
