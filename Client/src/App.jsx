import {Routes, Route} from 'react-router-dom'
import Header from './components/Header'
import Main from './views/Main'
import Login from './views/Login'
import Registro from './views/Registro'
import PaginaNoValida from './views/PaginaNoValida'

import './styles/Styles.css'

function App() {

  return (
    <>
      <Header/>
      <Routes>
        <Route path="/" element={<Main/>} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="*" element={<PaginaNoValida/>} />
      </Routes>
    </>
  )
}

export default App
