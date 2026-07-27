import React, { useState } from 'react';
import Login from './components/Login';
import Catalog from './components/Catalog';

function App() {
  const [token, setToken] = useState(
    localStorage.getItem('access_token') || localStorage.getItem('token')
  );
  
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Estado para controlar la visibilidad del modal de Login
  const [showLoginModal, setShowLoginModal] = useState(false);

  const handleLoginSuccess = (newToken, userData) => {
    localStorage.setItem('access_token', newToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    setShowLoginModal(false); // Cerramos el modal al loguearse con éxito
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  return (
    <div>
      {/* Mostramos el catálogo siempre */}
      <Catalog 
        currentUser={user} 
        onLogout={handleLogout} 
        onOpenLogin={() => setShowLoginModal(true)} 
      />

      {/* Modal flotante de Iniciar Sesión (Solo cuando showLoginModal es true) */}
      {showLoginModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{ position: 'relative', width: '100%', maxWidth: '400px' }}>
            <button 
              onClick={() => setShowLoginModal(false)}
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                background: 'none',
                border: 'none',
                color: '#fff',
                fontSize: '18px',
                cursor: 'pointer',
                zIndex: 1001
              }}
            >
              ✕
            </button>
            <Login onLoginSuccess={handleLoginSuccess} />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;