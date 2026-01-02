import { Routes, Route, Link, Navigate } from 'react-router-dom';
import PlaygroundPage from './pages/PlaygroundPage.jsx';
import ComparePage from './pages/ComparePage.jsx';

export default function App() {
  return (
    <div className='min-h-screen bg-slate-950 text-slate-100 flex flex-col'>
      <header className='border-b border-slate-800 bg-slate-900/60 '>
        <nav className='mx-auto flex max-w-6xl items-center justify-between px-6 py-3'>
          <div className='flex items-center gap-6'>
            <span className='text-lg font-semibold text-cyan-400'>
              Data visualization lab
            </span>
            <Link
              to='/playground'
              className='text-sm text-slate-200 hover:text-cyan-300'
            >
              Playground
            </Link>
            <Link
              to='/compare'
              className='text-sm text-slate-200 hover:text-cyan-300'
            >
              Compare
            </Link>
          </div>
        </nav>
      </header>

      <main className='flex-1'>
        <Routes>
          <Route path='/' element={<Navigate to='/playground' replace />} />
          <Route path='/playground' element={<PlaygroundPage />} />
          <Route path='/compare' element={<ComparePage />} />
        </Routes>
      </main>
    </div>
  );
}
