import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Subject from './pages/Subject'
import Lesson from './pages/Lesson'
import { Search, Favorites, StoryCategory, Prophet, Report } from './pages/Simple'
import { Today, Plans } from './pages/Plans'
import Schedule from './pages/Schedule'
import More from './pages/More'
import Sources from './pages/Sources'
import Settings from './pages/Settings'
import Admin from './pages/Admin'
import { NotFound } from './ui'
export default function App() {
  return <Routes>
    <Route path="/" element={<Home />} /><Route path="/subject/:subjectId" element={<Subject />} /><Route path="/lesson/:subjectId/:lessonId" element={<Lesson />} />
    <Route path="/search" element={<Search />} /><Route path="/favorites" element={<Favorites />} /><Route path="/stories/:category" element={<StoryCategory />} /><Route path="/prophets/:prophetId" element={<Prophet />} />
    <Route path="/today" element={<Today />} /><Route path="/plans" element={<Plans />} /><Route path="/schedule" element={<Schedule />} /><Route path="/admin" element={<Admin />} /><Route path="/report" element={<Report />} />
    <Route path="/more" element={<More />} /><Route path="/sources" element={<Sources />} /><Route path="/settings" element={<Settings />} />
    <Route path="*" element={<NotFound />} />
  </Routes>
}
