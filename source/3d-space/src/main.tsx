import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { JourneyApp } from './journey/JourneyApp';
import './index.css';

// The deployed /space/ experience opens on the journey; the original yearly
// memory-desk short film stays reachable through ?desk=1.
const params = new URLSearchParams(window.location.search);
const showDesk = params.get('desk') === '1';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>{showDesk ? <App /> : <JourneyApp />}</React.StrictMode>,
);
