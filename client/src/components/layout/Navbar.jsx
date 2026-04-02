import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../common/ThemeToggle';
import { HiLogout } from 'react-icons/hi';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-20 bg-white/80 dark:bg-dark-800/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-700/50">
      <div className="flex items-center justify-between px-6 py-3">
        <div className="md:hidden w-10" /> {/* spacer for mobile toggle */}

        <div className="flex-1" />

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-50 dark:bg-dark-700">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {user?.name}
            </span>
            <span className="px-2 py-0.5 text-xs font-medium rounded-md bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 capitalize">
              {user?.role}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="p-2.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 text-gray-500 hover:text-red-500 transition-all duration-200"
            title="Logout"
            id="logout-btn"
          >
            <HiLogout className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
