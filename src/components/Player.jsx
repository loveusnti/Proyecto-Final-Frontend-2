import React from 'react';

export default function Player({ currentPlayingSong, onClose }) {
  if (!currentPlayingSong) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: '#18191c',
      borderTop: '1px solid #35363c',
      padding: '12px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      zIndex: 1000,
      boxShadow: '0 -4px 12px rgba(0,0,0,0.6)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: '200px' }}>
        <div style={{ width: '48px', height: '48px', backgroundColor: '#2b2d31', borderRadius: '4px', overflow: 'hidden', flexShrink: 0 }}>
          {currentPlayingSong.cover ? (
            <img
              src={currentPlayingSong.cover.startsWith('http') ? currentPlayingSong.cover : `http://127.0.0.1:8000${currentPlayingSong.cover}`}
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#949ba4', fontSize: '10px' }}>🎵</div>
          )}
        </div>

        <div style={{ overflow: 'hidden' }}>
          <h5 style={{ margin: 0, color: '#fff', fontSize: '14px', fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {currentPlayingSong.title}
          </h5>
          <span style={{ color: '#b5bac1', fontSize: '12px' }}>
            {currentPlayingSong.artistName}
          </span>
        </div>
      </div>

      <div style={{ flex: 1, maxWidth: '500px', margin: '0 20px' }}>
        <audio
          autoPlay
          controls
          src={currentPlayingSong.audio_file.startsWith('http') ? currentPlayingSong.audio_file : `http://127.0.0.1:8000${currentPlayingSong.audio_file}`}
          style={{ width: '100%' }}
        />
      </div>

      <button
        onClick={onClose}
        title="Cerrar reproductor"
        style={{ background: 'none', border: 'none', color: '#949ba4', cursor: 'pointer', fontSize: '18px' }}
      >
        ✕
      </button>
    </div>
  );
}