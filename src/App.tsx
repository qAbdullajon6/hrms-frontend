import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from "react-router-dom";
import { Attendance, Candidates, Dashboard, DepartmentDetails, Departments, EmployeeDetails, Employees, EmployeesAdd, ForgotPassword, Holidays, Jobs, Leaves, Login, Notifications, Payroll, Profile, ResetPasswordPage, SetPasswordPage, Settings, StepFour, StepOne, StepThree, StepTwo, VerifyPage } from './modules';
import MainLayout from './layout/mainLayout';
import { AuthGuard } from './components/auth-guard';

const index = () => {
  const router = createBrowserRouter(
    createRoutesFromElements(
      <Route>
        {/* Public routes */}
        <Route path='/login' element={
          <AuthGuard requireAuth={false}>
            <Login />
          </AuthGuard>
        } />
        <Route path='/forgot-password' element={
          <AuthGuard requireAuth={false}>
            <ForgotPassword />
          </AuthGuard>
        } />
        <Route path='/verify' element={
          <AuthGuard requireAuth={false}>
            <VerifyPage />
          </AuthGuard>
        } />
        <Route path='/reset-password' element={
          <AuthGuard requireAuth={false}>
            <ResetPasswordPage />
          </AuthGuard>
        } />
        <Route path='/set-password' element={
          <AuthGuard requireAuth={false}>
            <SetPasswordPage />
          </AuthGuard>
        } />

        {/* Protected routes */}
        <Route path='/' element={
          <AuthGuard requireAuth={true}>
            <MainLayout />
          </AuthGuard>
        }>
          <Route index element={<Dashboard />} />
          <Route path='/employees' element={<Employees />} />
          <Route path="/employees/:id" element={<EmployeeDetails />} />
          <Route path='/employees/add' element={<EmployeesAdd />}>
            <Route index element={<StepOne />} />
            <Route path="/employees/add/step-two" element={<StepTwo />} />
            <Route path="/employees/add/step-three" element={<StepThree />} />
            <Route path="/employees/add/step-four" element={<StepFour />} />
          </Route>
          <Route path="/departments" element={<Departments />} />
          <Route path="/departments/:deptKey" element={<DepartmentDetails />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/payroll" element={<Payroll />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/candidates" element={<Candidates />} />
          <Route path="/leaves" element={<Leaves />} />
          <Route path="/holidays" element={<Holidays />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>
    )
  );

  return <RouterProvider router={router} />
}

export default index