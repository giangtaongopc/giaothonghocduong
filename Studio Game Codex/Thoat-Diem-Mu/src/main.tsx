import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './style.css'

const RigLab = lazy(() => import('./RigLab'))
const showRigLab = new URLSearchParams(location.search).has('mau-3d')

createRoot(document.getElementById('root')!).render(<StrictMode><Suspense fallback={<div role="status">Đang tải…</div>}>
  {showRigLab ? <RigLab /> : <App />}
</Suspense></StrictMode>)
