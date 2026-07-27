import React, { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Catalog({ currentUser, onLogout, onOpenLogin }) {
  const isAdmin = currentUser?.is_staff === true;

  const [artists, setArtists] = useState([]);
  const [selectedArtist, setSelectedArtist] = useState(null);
  const [selectedAlbum, setSelectedAlbum] = useState(null);

  // 🎧 Canción actual en reproducción (Reproductor inferior estilo Spotify)
  const [currentPlayingSong, setCurrentPlayingSong] = useState(null);

  // Estados para Artista
  const [artistName, setArtistName] = useState('');
  const [artistImage, setArtistImage] = useState(null);
  const [editingArtistId, setEditingArtistId] = useState(null);
  const [loadingArtist, setLoadingArtist] = useState(false);

  // Estados para Álbum
  const [albumTitle, setAlbumTitle] = useState('');
  const [albumDisquera, setAlbumDisquera] = useState('');
  const [albumCover, setAlbumCover] = useState(null);
  const [editingAlbumId, setEditingAlbumId] = useState(null);
  const [loadingAlbum, setLoadingAlbum] = useState(false);

  // 🎵 Estados para agregar canciones individuales
  const [songTitle, setSongTitle] = useState('');
  const [songFile, setSongFile] = useState(null);
  const [loadingSong, setLoadingSong] = useState(false);

  const getAuthHeaders = (extraHeaders = {}) => {
    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    return {
      headers: {
        ...extraHeaders,
        ...(token ? { 'Authorization': `Token ${token}` } : {})
      }
    };
  };

  const fetchArtists = async (selectedId = null) => {
    try {
      const res = await api.get('/api/artists/', getAuthHeaders());
      const data = res.data;
      setArtists(data);

      if (data.length > 0) {
        if (selectedId) {
          const found = data.find(a => a.id === selectedId);
          setSelectedArtist(found || data[0]);
        } else if (!selectedArtist) {
          setSelectedArtist(data[0]);
        } else {
          const updatedCurrent = data.find(a => a.id === selectedArtist.id);
          setSelectedArtist(updatedCurrent || data[0]);
        }
      } else {
        setSelectedArtist(null);
      }
    } catch (err) {
      console.error('Error al obtener artistas:', err);
    }
  };

  useEffect(() => {
    fetchArtists();
  }, []);

  // Mantener actualizado el álbum seleccionado cuando cambian los datos de los artistas
  useEffect(() => {
    if (selectedArtist && selectedAlbum) {
      const updatedAlbum = selectedArtist.albums?.find(a => a.id === selectedAlbum.id);
      if (updatedAlbum) setSelectedAlbum(updatedAlbum);
    }
  }, [selectedArtist]);

  // Guardar / Actualizar Artista
  const handleSaveArtist = async (e) => {
    e.preventDefault();
    if (!artistName.trim()) return alert('Por favor ingresa el nombre del artista.');

    setLoadingArtist(true);
    const formData = new FormData();
    formData.append('name', artistName);
    if (artistImage) formData.append('image', artistImage);

    try {
      if (editingArtistId) {
        await api.patch(`/api/artists/${editingArtistId}/`, formData, getAuthHeaders({ 'Content-Type': 'multipart/form-data' }));
        alert('¡Artista actualizado con éxito!');
      } else {
        const res = await api.post('/api/artists/', formData, getAuthHeaders({ 'Content-Type': 'multipart/form-data' }));
        setSelectedArtist(res.data);
      }

      setArtistName('');
      setArtistImage(null);
      setEditingArtistId(null);
      e.target.reset();
      await fetchArtists();
    } catch (err) {
      console.error('Error de red:', err);
      const errData = err.response?.data || err.message;
      alert('Error al guardar artista: ' + JSON.stringify(errData));
    } finally {
      setLoadingArtist(false);
    }
  };

  const handleEditArtistClick = (artist, e) => {
    e.stopPropagation();
    setEditingArtistId(artist.id);
    setArtistName(artist.name);
  };

  const handleDeleteArtist = async (artistId, e) => {
    e.stopPropagation();
    if (!window.confirm('¿Seguro que quieres eliminar este artista y sus álbumes?')) return;

    try {
      await api.delete(`/api/artists/${artistId}/`, getAuthHeaders());
      if (selectedArtist?.id === artistId) setSelectedArtist(null);
      fetchArtists();
    } catch (err) {
      console.error('Error al eliminar artista:', err);
      alert('No se pudo eliminar el artista.');
    }
  };

  // Guardar / Actualizar Álbum
  const handleSaveAlbum = async (e) => {
    e.preventDefault();
    if (!selectedArtist) return alert('Selecciona un artista primero.');
    if (!albumTitle.trim()) return alert('Por favor ingresa el título del álbum.');

    setLoadingAlbum(true);
    const formData = new FormData();
    formData.append('title', albumTitle);
    formData.append('disquera', albumDisquera);
    formData.append('artist', selectedArtist.id);
    if (albumCover) formData.append('cover', albumCover);

    try {
      if (editingAlbumId) {
        await api.patch(`/api/albums/${editingAlbumId}/`, formData, getAuthHeaders({ 'Content-Type': 'multipart/form-data' }));
        alert('¡Álbum actualizado con éxito!');
      } else {
        await api.post('/api/albums/', formData, getAuthHeaders({ 'Content-Type': 'multipart/form-data' }));
      }

      setAlbumTitle('');
      setAlbumDisquera('');
      setAlbumCover(null);
      setEditingAlbumId(null);
      e.target.reset();
      await fetchArtists(selectedArtist.id);
    } catch (err) {
      console.error('Error de red:', err);
      const errData = err.response?.data || err.message;
      alert('Error al guardar álbum: ' + JSON.stringify(errData));
    } finally {
      setLoadingAlbum(false);
    }
  };

  const handleEditAlbumClick = (album, e) => {
    e.stopPropagation();
    setEditingAlbumId(album.id);
    setAlbumTitle(album.title);
    setAlbumDisquera(album.disquera || '');
  };

  const handleDeleteAlbum = async (albumId, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm('¿Seguro que quieres eliminar este álbum?')) return;

    try {
      await api.delete(`/api/albums/${albumId}/`, getAuthHeaders());
      if (selectedAlbum?.id === albumId) setSelectedAlbum(null);
      fetchArtists(selectedArtist?.id);
    } catch (err) {
      console.error('Error al eliminar álbum:', err);
      alert('No se pudo eliminar el álbum.');
    }
  };

  // 🎵 Subir Canción Individual al Álbum Seleccionado
  const handleAddSong = async (e) => {
    e.preventDefault();
    if (!selectedAlbum) return alert('Selecciona un álbum primero.');
    if (!songTitle.trim()) return alert('Ingresa el título de la canción.');
    if (!songFile) return alert('Selecciona un archivo de audio (MP3/WAV).');

    setLoadingSong(true);
    const formData = new FormData();
    formData.append('title', songTitle);
    formData.append('audio_file', songFile);
    formData.append('album', selectedAlbum.id);

    try {
      await api.post('/api/songs/', formData, getAuthHeaders({ 'Content-Type': 'multipart/form-data' }));
      setSongTitle('');
      setSongFile(null);
      e.target.reset();
      await fetchArtists(selectedArtist.id);
      alert('¡Canción agregada con éxito!');
    } catch (err) {
      console.error('Error al subir canción:', err);
      const errData = err.response?.data || err.message;
      alert('Error al guardar la canción: ' + JSON.stringify(errData));
    } finally {
      setLoadingSong(false);
    }
  };

  const handleDeleteSong = async (songId) => {
    if (!window.confirm('¿Seguro que quieres eliminar esta canción?')) return;
    try {
      await api.delete(`/api/songs/${songId}/`, getAuthHeaders());
      if (currentPlayingSong?.id === songId) setCurrentPlayingSong(null);
      await fetchArtists(selectedArtist.id);
    } catch (err) {
      console.error('Error al eliminar canción:', err);
      alert('No se pudo eliminar la canción.');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#111214',
      color: '#f2f3f5',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      padding: '24px',
      paddingBottom: currentPlayingSong ? '110px' : '24px' // Espacio reservado para el reproductor fijo
    }}>
      
      {/* NAVBAR */}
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
                  onClick={() => {
                    setSelectedArtist(artist);
                    setSelectedAlbum(null);
                  }}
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

      {/* DETALLE Y ÁLBUMES DEL ARTISTA SELECCIONADO */}
      {selectedArtist && (
        <section style={{
          backgroundColor: '#2b2d31',
          border: '1px solid #35363c',
          borderRadius: '12px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px'
        }}>
          {/* Cabecera del Artista */}
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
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

          {/* Formulario para Agregar / Editar Álbum (Solo Admin) */}
          {isAdmin && (
            <div style={{
              backgroundColor: '#1e1f22',
              padding: '16px',
              borderRadius: '8px',
              border: '1px solid #35363c'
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

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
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

          {/* Discografía / Lista de Álbumes */}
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

          {/* VISTA DETALLADA DEL ÁLBUM SELECCIONADO Y CANCIONES TIPO SPOTIFY */}
          {selectedAlbum && (
            <div style={{
              backgroundColor: '#1e1f22',
              border: '1px solid #5865f2',
              borderRadius: '8px',
              padding: '20px',
              marginTop: '8px'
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

              {/* FORMULARIO PARA SUBIR CANCIONES INDIVIDUALES (SOLO ADMIN) */}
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
          )}

        </section>
      )}

      {/* 🟢 REPRODUCTOR FIJO INFERIOR (ESTILO SPOTIFY) */}
      {currentPlayingSong && (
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
            onClick={() => setCurrentPlayingSong(null)}
            title="Cerrar reproductor"
            style={{ background: 'none', border: 'none', color: '#949ba4', cursor: 'pointer', fontSize: '18px' }}
          >
            ✕
          </button>
        </div>
      )}

    </div>
  );
}