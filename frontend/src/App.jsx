import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom"
import Layout from "./Layout"
import Home from "./pages/Home"
import SignUp from "./pages/SignUp"
import Login from "./pages/Login"
import Settings from "./pages/Settings"
import Profile from "./pages/Profile"
import { useAuthStore } from "./store/useAuthStore"
import { useThemeStore } from "./store/useThemeStore"
import { useEffect } from "react"
import { Loader } from 'lucide-react'
import { Toaster } from 'react-hot-toast'

export default function App() {
  const { authUser, checkAuth, ischeckingAuth, onlineUsers } = useAuthStore()
  const {theme} = useThemeStore()

  console.log({onlineUsers});
  

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  useEffect(() => {
  document.documentElement.setAttribute("data-theme", theme);
}, [theme]);

  console.log({ authUser });

  if (ischeckingAuth && !authUser) return (
    <div className="flex justify-center items-center h-screen">
      <Loader className="size-10 animate-spin " />
    </div>
  )

  const router = createBrowserRouter([
    {
      path: '', element: <Layout />, children: [
        { index: true, element: authUser ? <Home /> : <Navigate to='/login' /> },
        { path: 'signup', element: !authUser ? <SignUp /> : <Navigate to='/' /> },
        { path: 'login', element: !authUser ? <Login /> : <Navigate to='/' /> },
        { path: 'settings', element: <Settings /> },
        { path: 'profile', element: authUser ? <Profile /> : <Navigate to='/login' /> },
      ]
    }
  ])
  return (
    <div>
        <RouterProvider router={router} />
        <Toaster />
    </div>
  )
}
