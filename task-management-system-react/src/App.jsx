import './App.css'
import { Routes, Route, BrowserRouter } from 'react-router-dom';

import { HomePage } from './pages/home/HomePage';
import { CreateTaskPage } from './pages/createTask/CreateTaskPage';
import { NotFoundPage } from './pages/notFoundPage/NotFoundPage';
import { TaskDetailsPage } from './pages/taskDetails/TaskDetailsPage';
import { UnauthorizedPage } from './pages/unauthorizedPage/UnauthorizedPage';

import { ProtectedRoute } from './auth/ProtectedRoute';

function App() {
  return (
    <>
      <title>Task Management System</title>

      <BrowserRouter>
        <Routes>
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          <Route element={<ProtectedRoute requiredRoles={["ADMIN", "USER"]}/>}>
            <Route index element={<HomePage />} />
            <Route path="/create-task" element={<CreateTaskPage />} />
            <Route path="/tasks/:taskId" element={<TaskDetailsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
