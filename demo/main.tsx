import { createRoot } from 'react-dom/client'

import { Glider } from '../src'
import '../src/style.css'
import './demo.css'

const FOLDERS = ['All notes', 'Recipes', 'Travel', 'Reading', 'Garden', 'Ideas']

createRoot(document.getElementById('root')!).render(
  <Glider className="folders">
    <ul>
      {FOLDERS.map((name) => (
        <li key={name} data-glider-row="">
          <a href="#">{name}</a>
        </li>
      ))}
    </ul>
  </Glider>,
)
