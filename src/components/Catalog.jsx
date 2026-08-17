import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import Navbar from './Navbar';
import ArtistSection from './ArtistSection';
import AlbumSection from './AlbumSection';
import SongList from './SongList';
import Player from './Player';

export default function Catalog({ currentUser, onLogout, onOpenLogin }) {
  const isAdmin = currentUser?.is_staff === true;

  const [artists, setArtists] = useState([]);
  const [selectedArtist, setSelectedArtist] = useState(null);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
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

  // Estados para Canciones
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

  useEffect(() => {
    if (selectedArtist && selectedAlbum) {
      const updatedAlbum = selectedArtist.albums?.find(a => a.id === selectedAlbum.id);
      if (updatedAlbum) setSelectedAlbum(updatedAlbum);
    }
  }, [selectedArtist]);

  // Artista CRUD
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

  // Álbum CRUD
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

  // Canción CRUD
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
      paddingBottom: currentPlayingSong ? '110px' : '24px'
    }}>
      <Navbar
        isAdmin={isAdmin}
        onLogout={onLogout}
        onOpenLogin={onOpenLogin}
      />

      <ArtistSection
        artists={artists}
        selectedArtist={selectedArtist}
        onSelectArtist={(artist) => {
          setSelectedArtist(artist);
          setSelectedAlbum(null);
        }}
        isAdmin={isAdmin}
        artistName={artistName}
        setArtistName={setArtistName}
        setArtistImage={setArtistImage}
        editingArtistId={editingArtistId}
        setEditingArtistId={setEditingArtistId}
        loadingArtist={loadingArtist}
        handleSaveArtist={handleSaveArtist}
        handleEditArtistClick={handleEditArtistClick}
        handleDeleteArtist={handleDeleteArtist}
      />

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
          <AlbumSection
            selectedArtist={selectedArtist}
            selectedAlbum={selectedAlbum}
            setSelectedAlbum={setSelectedAlbum}
            isAdmin={isAdmin}
            albumTitle={albumTitle}
            setAlbumTitle={setAlbumTitle}
            albumDisquera={albumDisquera}
            setAlbumDisquera={setAlbumDisquera}
            setAlbumCover={setAlbumCover}
            editingAlbumId={editingAlbumId}
            setEditingAlbumId={setEditingAlbumId}
            loadingAlbum={loadingAlbum}
            handleSaveAlbum={handleSaveAlbum}
            handleEditAlbumClick={handleEditAlbumClick}
            handleDeleteAlbum={handleDeleteAlbum}
          />

          <SongList
            selectedAlbum={selectedAlbum}
            setSelectedAlbum={setSelectedAlbum}
            selectedArtist={selectedArtist}
            isAdmin={isAdmin}
            songTitle={songTitle}
            setSongTitle={setSongTitle}
            setSongFile={setSongFile}
            loadingSong={loadingSong}
            handleAddSong={handleAddSong}
            handleDeleteSong={handleDeleteSong}
            currentPlayingSong={currentPlayingSong}
            setCurrentPlayingSong={setCurrentPlayingSong}
          />
        </section>
      )}

      <Player
        currentPlayingSong={currentPlayingSong}
        onClose={() => setCurrentPlayingSong(null)}
      />
    </div>
  );
}