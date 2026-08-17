import React from 'react';

export default function SongList({
  selectedAlbum,
  setSelectedAlbum,
  selectedArtist,
  isAdmin,
  songTitle,
  setSongTitle,
  setSongFile,
  loadingSong,
  handleAddSong,
  handleDeleteSong,
  currentPlayingSong,
  setCurrentPlayingSong
}) {
  if (!selectedAlbum) return null;

  return (
    <div style={{
      backgroundColor: '#1e1f22',
      border: '1px solid #5865f2',
      borderRadius: '8px',
      padding: '20px',
      marginTop: '24px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#5865f2', margin: 0 }}>
          📀 {selectedAlbum.title}
        </h3>
        <button
          onClick={() => setSelectedAlbum(null)}
          style={{ background: 'none', border: 'none', color: '#949ba4', cursor: 'pointer', fontSize: '16px' }}
        >
          ✕ Cerrar
        </button>
      </div>

      <p style={{ fontSize: '14px', color: '#b5bac1', margin: '0 0 16px 0' }}>
        <strong style={{ color: '#fff' }}>Disquera:</strong> {selectedAlbum.disquera || 'No especificada'}
      </p>

      {/* FORMULARIO AGREGAR CANCIÓN (ADMIN) */}
      {isAdmin && (
        <div style={{ backgroundColor: '#2b2d31', padding: '14px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #35363c' }}>
          <strong style={{ color: '#23a55a', fontSize: '13px', display: 'block', marginBottom: '8px' }}>
            + Subir Nueva Canción a este Álbum
          </strong>
          <form onSubmit={handleAddSong} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="Nombre de la canción..."
              value={songTitle}
              onChange={(e) => setSongTitle(e.target.value)}
              style={{
                backgroundColor: '#1e1f22',
                border: '1px solid #35363c',
                borderRadius: '6px',
                padding: '8px 12px',
                color: '#fff',
                fontSize: '13px',
                flex: '1',
                minWidth: '180px',
                outline: 'none'
              }}
            />

            <input
              type="file"
              accept="audio/*"
              onChange={(e) => setSongFile(e.target.files[0] || null)}
              style={{ color: '#b5bac1', fontSize: '12px' }}
            />

            <button
              type="submit"
              disabled={loadingSong}
              style={{
                backgroundColor: '#5865f2',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                padding: '8px 16px',
                fontWeight: 'bold',
                fontSize: '13px',
                cursor: loadingSong ? 'not-allowed' : 'pointer'
              }}
            >
              {loadingSong ? 'Subiendo...' : '+ Agregar Canción'}
            </button>
          </form>
        </div>
      )}

      {/* TRACKLIST DE CANCIONES */}
      <strong style={{ color: '#fff', fontSize: '14px', display: 'block', marginBottom: '10px' }}>
        Lista de Canciones:
      </strong>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {selectedAlbum.songs && selectedAlbum.songs.length > 0 ? (
          selectedAlbum.songs.map((song, index) => {
            const isPlaying = currentPlayingSong?.id === song.id;

            return (
              <div
                key={song.id}
                onClick={() => setCurrentPlayingSong({
                  ...song,
                  artistName: selectedArtist.name,
                  albumTitle: selectedAlbum.title,
                  cover: selectedAlbum.cover
                })}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  backgroundColor: isPlaying ? '#23a55a22' : '#2b2d31',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  border: isPlaying ? '1px solid #23a55a' : '1px solid transparent',
                  transition: 'all 0.2s'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ color: isPlaying ? '#23a55a' : '#949ba4', fontWeight: 'bold', fontSize: '13px', width: '20px' }}>
                    {isPlaying ? '▶' : index + 1}
                  </span>
                  <span style={{ color: isPlaying ? '#23a55a' : '#fff', fontWeight: 'bold', fontSize: '14px' }}>
                    {song.title}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ color: '#23a55a', fontSize: '12px' }}>
                    {isPlaying ? 'Sonando ahora...' : 'Haz clic para reproducir 🎵'}
                  </span>

                  {isAdmin && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSong(song.id);
                      }}
                      title="Eliminar canción"
                      style={{
                        backgroundColor: 'transparent',
                        color: '#da373c',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '14px'
                      }}
                    >
                      🗑️
                    </button>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <p style={{ color: '#949ba4', fontSize: '13px', margin: 0 }}>
            Este álbum aún no tiene canciones cargadas.
          </p>
        )}
      </div>
    </div>
  );
}