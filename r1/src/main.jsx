import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// --- 1. Import the store and Provider ---
import { store } from './app/store'
import { Provider } from 'react-redux'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* --- 2. Wrap your <App> component with the <Provider> --- */}
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>,
)