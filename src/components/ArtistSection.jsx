import React from 'react';

export default function ArtistSection({
  artists,
  selectedArtist,
  onSelectArtist,
  isAdmin,
  artistName,
  setArtistName,
  setArtistImage,
  editingArtistId,
  setEditingArtistId,
  loadingArtist,
  handleSaveArtist,
  handleEditArtistClick,
  handleDeleteArtist
}) {
  return (
    <div>
      {/* PANEL ADMIN: AGREGAR O EDITAR ARTISTA */}
      {isAdmin && (
        <section style={{
          backgroundColor: '#2b2d31',
          padding: '20px',
          borderRadius: '12px',
          border: '1px solid #35363c',
          marginBottom: '32px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 'bold', color: '#5865f2', margin: 0 }}>
              {editingArtistId ? '✏️ Modo Edición — Modificar Artista' : '⚡ Panel de Administración — Agregar Artista'}
            </h2>
            {editingArtistId && (
              <button
                onClick={() => { setEditingArtistId(null); setArtistName(''); setArtistImage(null); }}
                style={{ background: 'none', border: 'none', color: '#949ba4', cursor: 'pointer', fontSize: '12px' }}
              >
                Cancelar Edición
              </button>
            )}
          </div>

          <form onSubmit={handleSaveArtist} style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', marginTop: '12px' }}>
            <input
              type="text"
              placeholder="Nombre del artista..."
              value={artistName}
              onChange={(e) => setArtistName(e.target.value)}
              style={{
                backgroundColor: '#1e1f22',
                border: '1px solid #35363c',
                borderRadius: '6px',
                padding: '10px 14px',
                color: '#fff',
                fontSize: '14px',
                flex: '1',
                minWidth: '200px',
                outline: 'none'
              }}
            />

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setArtistImage(e.target.files[0] || null)}
              style={{ color: '#b5bac1', fontSize: '13px' }}
            />

            <button
              type="submit"
              disabled={loadingArtist}
              style={{
                backgroundColor: editingArtistId ? '#f0b232' : '#5865f2',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                padding: '10px 20px',
                fontWeight: 'bold',
                fontSize: '14px',
                cursor: loadingArtist ? 'not-allowed' : 'pointer'
              }}
            >
              {loadingArtist ? 'Guardando...' : (editingArtistId ? 'Actualizar Artista' : '+ Guardar Artista')}
            </button>
          </form>
        </section>
      )}

      {/* REJILLA DE ARTISTAS */}
      <section style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#fff', marginBottom: '16px' }}>
          Artistas
        </h2>

        {artists.length === 0 ? (
          <p style={{ color: '#949ba4', fontSize: '14px' }}>No hay artistas registrados aún.</p>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: '16px'
          }}>
            {artists.map((artist) => {
              const isSelected = selectedArtist?.id === artist.id;
              const imageUrl = artist.image
                ? (artist.image.startsWith('http') ? artist.image : `http://127.0.0.1:8000${artist.image}`)
                : null;

              return (
                <div
                  key={artist.id}
                  onClick={() => onSelectArtist(artist)}
                  style={{
                    backgroundColor: isSelected ? '#35373c' : '#2b2d31',
                    border: isSelected ? '2px solid #5865f2' : '1px solid #35363c',
                    borderRadius: '12px',
                    padding: '12px',
                    cursor: 'pointer',
                    position: 'relative',
                    transition: 'all 0.2s'
                  }}
                >
                  {isAdmin && (
                    <div style={{ position: 'absolute', top: '8px', right: '8px', display: 'flex', gap: '4px', zIndex: 2 }}>
                      <button
                        onClick={(e) => handleEditArtistClick(artist, e)}
                        title="Editar artista"
                        style={{
                          backgroundColor: 'rgba(240, 178, 50, 0.9)',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '50%',
                          width: '26px',
                          height: '26px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '11px'
                        }}
                      >
                        ✏️
                      </button>
                      <button
                        onClick={(e) => handleDeleteArtist(artist.id, e)}
                        title="Eliminar artista"
                        style={{
                          backgroundColor: 'rgba(218, 55, 60, 0.9)',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '50%',
                          width: '26px',
                          height: '26px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '11px'
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  <div style={{
                    width: '100%',
                    height: '160px',
                    borderRadius: '8px',
                    backgroundColor: '#1e1f22',
                    overflow: 'hidden',
                    marginBottom: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={artist.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <span style={{ color: '#949ba4', fontSize: '12px' }}>Sin Foto</span>
                    )}
                  </div>

                  <h3 style={{
                    fontSize: '14px',
                    fontWeight: 'bold',
                    color: '#fff',
                    margin: 0,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {artist.name}
                  </h3>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}