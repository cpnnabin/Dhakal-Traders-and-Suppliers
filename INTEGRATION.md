# Integration Guide — Flutter + React ↔ Node/Express

This document explains how both MVVM frontends connect to the Node.js Express backend, end to end.

---

## 1. Network configuration

The base URL lives in a single constant per frontend.

### Flutter (`flutter_app/lib/core/constants/app_constants.dart`)

```dart
static const String baseUrl = 'http://10.0.2.2:5001';
```

### React (`frontend/src/core/constants/appConstants.jsx`)

```jsx
static baseUrl = 'http://10.0.2.2:5001';
```

| Target | Value to use |
|--------|--------------|
| Android emulator | `http://10.0.2.2:5001` (default) |
| iOS simulator | `http://localhost:5001` |
| Physical device | Your computer's LAN IP, e.g. `http://192.168.1.42:5001` |
| React web (localhost) | `http://localhost:5001` |

> `10.0.2.2` is the Android emulator's alias for the host machine's `localhost`.
> Make sure the backend is running on the same port before starting the app.

---

## 2. Dependency injection (wiring)

### Flutter — `flutter_app/lib/main.dart`

```dart
final prefs = await SharedPreferences.getInstance();          // token storage
final apiClient = ApiClient(http.Client(), prefs);            // HTTP + Bearer token
final authRepository = AuthRepositoryImpl(apiClient, prefs);  // auth data source
final taskRepository = TaskRepositoryImpl(apiClient);         // task data source

runApp(MultiProvider(providers: [
  ChangeNotifierProvider(create: (_) => AuthViewModel(authRepository)),
  ChangeNotifierProvider(create: (_) => TaskViewModel(taskRepository)),
], child: const TaskManagerApp()));
```

### React — `frontend/src/main.jsx`

```jsx
const storage = window.localStorage;                          // token storage
const apiClient = new ApiClient(window.fetch.bind(window), storage); // fetch + Bearer token
const authRepository = new AuthRepositoryImpl(apiClient, storage); // auth data source
const taskRepository = new TaskRepositoryImpl(apiClient);     // task data source

const authViewModel = new AuthViewModel(authRepository);
const taskViewModel = new TaskViewModel(taskRepository);

root.render(
  React.createElement(TaskManagerApp, {
    authViewModel,
    taskViewModel,
    navigateTo,
    currentRoute,
  }),
);
```

Both are the **Composition Root** — ViewModels depend on repository *interfaces*, so the implementation can be swapped (e.g. a mock repository for tests) without touching the UI.

---

## 3. Request flow (example: login)

Both frontends follow the same flow:

1. **View** (screen) calls `viewModel.login(email, password)`.
2. **ViewModel** (`AuthViewModel.login`) sets `isLoading = true`, calls `_authRepository.login(...)`.
3. **Repository** (`AuthRepositoryImpl.login`) calls `_apiClient.post('/api/auth/login', body: {...})`.
4. **ApiClient** attaches headers, POSTs to the Express backend, throws typed `AppException` on non-2xx.
5. Repository parses JSON into `AuthResponse`, saves the JWT + user to storage.
6. ViewModel sets `isLoading = false`, notifies listeners → UI rebuilds.
7. On success, the screen navigates to `/home`.

---

## 4. Authentication & the Bearer token

| | Flutter | React |
|---|---------|-------|
| Token storage key | `auth_token` | `auth_token` |
| Storage mechanism | `SharedPreferences` | `localStorage` |
| User profile key | `cached_user` | `cached_user` |
| Header sent | `Authorization: Bearer <token>` | `Authorization: Bearer <token>` |

- After register/login, the JWT is stored under key `auth_token`.
- `ApiClient` reads the token on every request and sends `Authorization: Bearer <token>`.
- `AuthViewModel.isLoggedIn` reflects whether a token exists.
- `HomeScreen` redirects to `/login` if `!isLoggedIn`.
- `AuthViewModel.logout()` clears the token and navigates back to login.

---

## 5. MVVM data flow (tasks)

Both frontends share the same architecture:

```
View (Screen/Widget)
      │ listens to
      ▼
ViewModel ── isLoading / error / tasks
      │ calls
      ▼
Repository (interface) ───────▶ RepositoryImpl
      │                                  │
      ▼                                  ▼
ApiClient ◄────────────────────────── Express /api/tasks
      │
      ▼
HTTP response (JSON) → parsed to List<TaskModel>
```

The View never talks to the network directly — it only observes the ViewModel and triggers actions.

---

## 6. Error handling across the boundary

| Layer | Mechanism |
|-------|-----------|
| Express backend | `AppError` + global `errorHandler` middleware → consistent JSON `{ success:false, message }` |
| Flutter `ApiClient` | Maps status codes → typed exceptions (`BadRequestException`, `FetchDataException`, etc.) |
| React `ApiClient` | Maps status codes → typed exceptions (`BadRequestException`, `FetchDataException`, etc.) |
| Repository | Lets exceptions propagate to the ViewModel |
| ViewModel | Catches exceptions, calls `setError(message)` → UI shows the error |
| View | Reads `viewModel.error` and displays it |

Example error the user sees: "Invalid email or password", "Task not found", or "Network error: ...".

---

## 7. Running both together

```bash
# Terminal 1 — backend
cd backend
cp .env.example .env
npm install
npm run dev      # http://localhost:5001

# Terminal 2 — Flutter
cd flutter_app
flutter pub get
flutter run      # ensure baseUrl matches backend port

# Terminal 3 — React
cd frontend
npm install      # react, react-dom, and a bundler (vite)
npm run dev      # ensure baseUrl matches backend port
```

Then register a user, add tasks, and verify they persist across app restarts (token is stored locally).

---

## 8. Swapping to a real database

The backend currently uses an in-memory store (`backend/models/store.js`). To use MongoDB:

1. Set `MONGODB_URI=mongodb://...` in `backend/.env`
2. Add Mongoose models for `User` and `Task`
3. Replace the store functions in `controllers/*` with Mongoose queries

No frontend changes are required — the API contract stays the same.

---

## 9. File map (integration-relevant)

| File | Role |
|------|------|
| `backend/app.js` | Express middleware + route mounting |
| `backend/controllers/authController.js` | register/login/me handlers |
| `backend/controllers/taskController.js` | task CRUD handlers |
| `backend/middleware/auth.js` | JWT protect middleware |
| `flutter_app/lib/core/constants/app_constants.dart` | Flutter API base URL + endpoints |
| `flutter_app/lib/core/network/api_client.dart` | Flutter HTTP client + Bearer token + error mapping |
| `flutter_app/lib/data/repositories/auth_repository_impl.dart` | Flutter Auth API implementation |
| `flutter_app/lib/data/repositories/task_repository_impl.dart` | Flutter Task API implementation |
| `frontend/src/core/constants/appConstants.jsx` | React API base URL + endpoints |
| `frontend/src/core/network/apiClient.jsx` | React fetch wrapper + Bearer token + error mapping |
| `frontend/src/Data/repositories/authRepositoryImpl.jsx` | React Auth API implementation |
| `frontend/src/Data/repositories/taskRepositoryImpl.jsx` | React Task API implementation |
| `flutter_app/lib/presentation/viewmodels/auth_viewmodel.dart` | Flutter Auth UI state |
| `flutter_app/lib/presentation/viewmodels/task_viewmodel.dart` | Flutter Task UI state |
| `frontend/src/presentation/viewmodels/authViewModel.jsx` | React Auth UI state |
| `frontend/src/presentation/viewmodels/taskViewModel.jsx` | React Task UI state |
| `flutter_app/lib/presentation/screens/login_screen.dart` | Flutter Login UI |
| `flutter_app/lib/presentation/screens/home_screen.dart` | Flutter Task list UI |
| `frontend/src/presentation/screens/loginScreen.jsx` | React Login UI |
| `frontend/src/presentation/screens/homeScreen.jsx` | React Task list UI |
