# Frontend — пользователи и права

React 19 + Vite + Redux Toolkit (RTK Query) + Ant Design 6.

Полное описание проекта, схема базы и список эндпоинтов — в README в корне
репозитория.

## Запуск

```bash
npm install
cp .env.example .env      # необязательно: значения по умолчанию рабочие
npm run dev               # http://localhost:5173
```

Backend должен быть запущен на `http://localhost:3000` — Vite проксирует туда
все запросы к `/api`, поэтому CORS не задействован. Другой адрес задаётся
переменной `VITE_PROXY_TARGET` в `.env`.

## Команды

| Команда | Что делает |
|---|---|
| `npm run dev` | сервер разработки с HMR |
| `npm run build` | production-сборка в `dist/` |
| `npm run preview` | локальный просмотр собранной версии |
| `npm run lint` | проверка ESLint |

## Структура

```
src/
├── app/              store Redux, конфигурация навигации и стартовой страницы
├── components/       MainLayout, RequireAuth, RequirePermission
├── features/auth/    состояние авторизации, хук useAuth
├── pages/            Login, Users, UserForm, Payments, Reports, Profile, 403, 404
└── services/         RTK Query: baseApi, authApi, usersApi, catalogApi
```

## Как устроен доступ

`useAuth` берёт профиль из `GET /auth/me` — клиент не хранит права
самостоятельно и всегда отражает актуальный ответ сервера. Маршруты
оборачиваются в `RequirePermission`, недоступный раздел показывает страницу
403 и пропадает из меню. Это удобство интерфейса: настоящую проверку делает
backend, он ответит 403 независимо от состояния браузера.

При ответе 401 токен сбрасывается в `baseQuery`, и пользователь возвращается
на страницу входа — с сохранением адреса, куда он шёл.
