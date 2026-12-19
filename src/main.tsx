import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/sonner'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <TooltipProvider delay={300}>
        <App />
        <Toaster position="bottom-right" closeButton visibleToasts={4} />
      </TooltipProvider>
    </BrowserRouter>
  </StrictMode>,
)
