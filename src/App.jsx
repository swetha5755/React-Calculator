import Calculator from './components/Calculator'
import './App.css'

export default function App() {
  return (
    <main className="app">
      <h1 className="visually-hidden">Calculator</h1>
      <Calculator />
      <p className="app__hint">Use your keyboard: Enter for =, Backspace to delete, Esc to clear.</p>
    </main>
  )
}
