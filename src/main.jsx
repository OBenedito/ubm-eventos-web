import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { SessaoProvider } from './contexto/SessaoContext' // NOVO (Aula 12)
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      {/* NOVO (Aula 12): a sessão envolve o App inteiro — toda página e todo
          componente lá dentro podem perguntar "quem está logado?" */}
      <SessaoProvider>
        <App />
      </SessaoProvider>
    </BrowserRouter>
  </StrictMode>,
)