import React from 'react';

export default function AlbumSection({
  selectedArtist,
  selectedAlbum,
  setSelectedAlbum,
  isAdmin,
  albumTitle,
  setAlbumTitle,
  albumDisquera,
  setAlbumDisquera,
  setAlbumCover,
  editingAlbumId,
  setEditingAlbumId,
  loadingAlbum,
  handleSaveAlbum,
  handleEditAlbumClick,
  handleDeleteAlbum
}) {
  if (!selectedArtist) return null;

  return (
    <div>
      {/* Cabecera del Artista */}
      <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{
          width: '90px',
          height: '90px',
          borderRadius: '50%',
          overflow: 'hidden',
          backgroundColor: '#1e1f22',
          flexShrink: 0
        }}>
          {selectedArtist.image ? (
            <img
              src={selectedArtist.image.startsWith('http') ? selectedArtist.image : `http://127.0.0.1:8000${selectedArtist.image}`}
              alt={selectedArtist.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: '#949ba4', fontSize: '12px' }}>Sin Foto</div>
          )}
        </div>

        <div>
          <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#5865f2', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Artista Seleccionado
          </span>
          <h2 style={{ fontSize: '26px', fontWeight: 'bold', color: '#fff', margin: '4px 0 0 0' }}>
            {selectedArtist.name}
          </h2>
        </div>
      </div>

      {/* Formulario Agregar / Editar Álbum (Admin) */}
      {isAdmin && (
        <div style={{
          backgroundColor: '#1e1f22',
          padding: '16px',
          borderRadius: '8px',
          border: '1px solid #35363c',
          marginBottom: '24px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: editingAlbumId ? '#f0b232' : '#23a55a', margin: 0 }}>
              {editingAlbumId ? '✏️ Modificar Álbum' : `+ Agregar Álbum a ${selectedArtist.name}`}
            </h4>
            {editingAlbumId && (
              <button
                onClick={() => { setEditingAlbumId(null); setAlbumTitle(''); setAlbumDisquera(''); setAlbumCover(null); }}
                style={{ background: 'none', border: 'none', color: '#949ba4', cursor: 'pointer', fontSize: '12px' }}
              >
                Cancelar Edición
              </button>
            )}
          </div>

          <form onSubmit={handleSaveAlbum} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <input
                type="text"
                placeholder="Título del álbum..."
                value={albumTitle}
                onChange={(e) => setAlbumTitle(e.target.value)}
                style={{
                  backgroundColor: '#2b2d31',
                  border: '1px solid #35363c',
                  borderRadius: '6px',
                  padding: '8px 12px',
                  color: '#fff',
                  fontSize: '14px',
                  flex: '1',
                  minWidth: '180px',
                  outline: 'none'
                }}
              />

              <input
                type="text"
                placeholder="Disquera (ej: Universal, Sony...)"
                value={albumDisquera}
                onChange={(e) => setAlbumDisquera(e.target.value)}
                style={{
                  backgroundColor: '#2b2d31',
                  border: '1px solid #35363c',
                  borderRadius: '6px',
                  padding: '8px 12px',
                  color: '#fff',
                  fontSize: '14px',
                  flex: '1',
                  minWidth: '180px',
                  outline: 'none'
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'gap', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', color: '#b5bac1', fontSize: '12px', marginBottom: '4px' }}>Portada del Álbum:</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setAlbumCover(e.target.files[0] || null)}
                  style={{ color: '#b5bac1', fontSize: '13px' }}
                />
              </div>

              <button
                type="submit"
                disabled={loadingAlbum}
                style={{
                  backgroundColor: editingAlbumId ? '#f0b232' : '#23a55a',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '8px 16px',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  cursor: loadingAlbum ? 'not-allowed' : 'pointer'
                }}
              >
                {loadingAlbum ? 'Guardando...' : (editingAlbumId ? 'Actualizar Álbum' : '+ Guardar Álbum')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grid de Álbumes */}
      <div>
        <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#fff', marginBottom: '16px' }}>
          Álbumes / Discografía
        </h3>

        {selectedArtist.albums && selectedArtist.albums.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: '16px'
          }}>
            {selectedArtist.albums.map((album) => {
              const coverUrl = album.cover
                ? (album.cover.startsWith('http') ? album.cover : `http://127.0.0.1:8000${album.cover}`)
                : null;
              const isSelected = selectedAlbum?.id === album.id;

              return (
                <div
                  key={album.id}
                  onClick={() => setSelectedAlbum(album)}
                  style={{
                    backgroundColor: isSelected ? '#35373c' : '#1e1f22',
                    border: isSelected ? '2px solid #23a55a' : '1px solid #35363c',
                    borderRadius: '8px',
                    padding: '10px',
                    position: 'relative',
                    cursor: 'pointer'
                  }}
                >
                  {isAdmin && (
                    <div style={{ position: 'absolute', top: '6px', right: '6px', display: 'flex', gap: '4px', zIndex: 2 }}>
                      <button
                        onClick={(e) => handleEditAlbumClick(album, e)}
                        title="Editar álbum"
                        style={{
                          backgroundColor: 'rgba(240, 178, 50, 0.9)',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '50%',
                          width: '22px',
                          height: '22px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '10px'
                        }}
                      >
                        ✏️
                      </button>
                      <button
                        onClick={(e) => handleDeleteAlbum(album.id, e)}
                        title="Eliminar álbum"
                        style={{
                          backgroundColor: 'rgba(218, 55, 60, 0.9)',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '50%',
                          width: '22px',
                          height: '22px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '10px'
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  <div style={{
                    width: '100%',
                    height: '130px',
                    borderRadius: '6px',
                    backgroundColor: '#2b2d31',
                    overflow: 'hidden',
                    marginBottom: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {coverUrl ? (
                      <img
                        src={coverUrl}
                        alt={album.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <span style={{ color: '#949ba4', fontSize: '11px' }}>Sin Portada</span>
                    )}
                  </div>

                  <h4 style={{
                    fontSize: '13px',
                    fontWeight: 'bold',
                    color: '#fff',
                    margin: 0,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {album.title}
                  </h4>

                  <p style={{ fontSize: '11px', color: '#23a55a', margin: '4px 0 0 0' }}>
                    Ver lista de canciones ➔
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ color: '#949ba4', fontSize: '14px', margin: 0 }}>
            Este artista aún no tiene álbumes registrados.
          </p>
        )}
      </div>
    </div>
  );
}