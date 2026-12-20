import { useEffect, useState } from 'react'
import './App.css'
import Navbar from './components/Navbar'
import Register from './pages/Register'
import Home from './pages/Home'
import Login from './pages/Login'
import { Routes, Route } from 'react-router-dom'
import RoomDetail from './pages/RoomDetail'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import ChatBot from './components/ChatBot'

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('rentnepal-theme') || 'light')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('rentnepal-theme', theme)
  }, [theme])

  return (
    <>
     
      <Navbar theme={theme} onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
      <Routes>
        <Route path='/' element={<Home/>}/>
        <Route path='/register' element={<Register/>}/>
        <Route path='/login' element={<Login/>}/>
        <Route path='/rooms/:id' element={<RoomDetail/>}/>
         <Route path='/dashboard' element={<Dashboard/>}/>
         <Route path='/profile' element={<Profile/>}/>
         
      </Routes>
       <ChatBot/>
      <div>
        
      </div>
    </>
  )
}

export default App
