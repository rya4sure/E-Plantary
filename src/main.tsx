import { createRoot } from 'react-dom/client';
import App from './app/App.tsx';
import { MqttProvider } from './app/context/MqttContext.tsx';
import './styles/index.css';

createRoot(document.getElementById('root')!).render(
  <MqttProvider>
    <App />
  </MqttProvider>,
);