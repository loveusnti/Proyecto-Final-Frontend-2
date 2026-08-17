import React from 'react';

export default function Navbar({ isAdmin, onLogout, onOpenLogin }) {
  return (
    <header style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingBottom: '20px',
      borderBottom: '1px solid #2b2d31',
      marginBottom: '24px'
    }}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
          Catálogo de Música
        </h1>
        {isAdmin && (
          <span style={{ fontSize: '12px', color: '#23a55a', fontWeight: 'bold' }}>
            ● Modo Administrador
          </span>
        )}
      </div>

      {isAdmin ? (
        <button
          onClick={onLogout}
          style={{
            backgroundColor: '#da373c',
            color: '#fff',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            fontWeight: 'bold',
            fontSize: '13px',
            cursor: 'pointer'
          }}
        >
          Cerrar Sesión
        </button>
      ) : (
        <button
          onClick={onOpenLogin}
          style={{
            backgroundColor: '#5865f2',
            color: '#fff',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            fontWeight: 'bold',
            fontSize: '13px',
            cursor: 'pointer'
          }}
        >
          Iniciar Sesión (Admin)
        </button>
      )}
    </header>
  );
}