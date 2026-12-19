import { Outlet } from 'react-router-dom';
import { ToastContainer } from '../context/ToastContext.jsx';
import Navbar from './Navbar.jsx';

export default function Layout() {
  return (
    <div>
      <Navbar />
      <main className="container">
        <Outlet />
      </main>
      <ToastContainer />
    </div>
  );
}
