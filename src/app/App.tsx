import { useEffect } from "react"
import { Routes, Route, Navigate, useNavigate } from "react-router-dom"
import { LandingPage, AccountTypePage, AuthPage } from '../pages/auth/index';
import { CustomerApp } from './CustomerApp';
import { SellerApp } from './SellerApp';
import { AdminApp } from './AdminApp';
import { useAuth } from '../contexts/AuthContext';
import { PageLoader } from '../components/ui/Skeleton';

export default function App() {
  const { session, profile, loading, signOut } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    // Redirect logic handled in Route elements directly for simplicity,
    // but if needed we can handle specific global redirects here.
  }, [session, profile]);

  const handleLogout = async () => { 
    await signOut();
    navigate('/');
  }

  if (loading) {
    return <PageLoader />
  }

  const activeUser = session && profile ? { ...session.user, ...profile, name: profile.full_name } : null;

  return (
    <Routes>
      <Route path="/" element={activeUser ? <Navigate to={`/${activeUser.role}`} replace /> : <LandingPage />} />
      <Route path="/account-type" element={activeUser ? <Navigate to={`/${activeUser.role}`} replace /> : <AccountTypePage />} />
      <Route path="/auth" element={activeUser ? <Navigate to={`/${activeUser.role}`} replace /> : <AuthPage />} />
      
      <Route path="/customer/*" element={activeUser?.role === 'customer' ? <CustomerApp user={activeUser} onLogout={handleLogout}/> : <Navigate to="/" replace />} />
      <Route path="/seller/*" element={activeUser?.role === 'seller' ? <SellerApp user={activeUser} onLogout={handleLogout}/> : <Navigate to="/" replace />} />
      <Route path="/admin/*" element={activeUser?.role === 'admin' ? <AdminApp user={activeUser} onLogout={handleLogout}/> : <Navigate to="/" replace />} />
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}