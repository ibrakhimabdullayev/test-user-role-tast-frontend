import { App as AntApp, ConfigProvider } from 'antd';
import ruRU from 'antd/locale/ru_RU';
import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './App.jsx';
import { store } from './app/store';
import './index.css';

dayjs.locale('ru');

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <ConfigProvider
        locale={ruRU}
        theme={{ token: { colorPrimary: '#2f54eb', borderRadius: 8 } }}
      >
        {/* AntApp даёт message/modal доступ к контексту темы — статические
            вызовы antd этого не умеют. */}
        <AntApp>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AntApp>
      </ConfigProvider>
    </Provider>
  </StrictMode>,
);
