import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { 
  Film, Search, Star, Heart, Eye, Plus, Calendar, 
  TrendingUp, User, Menu, X, BarChart2, Clock, 
  MessageSquare, ChevronRight, PlayCircle, MoreHorizontal,
  Filter, Share2, Settings, LogOut, Loader2, Save, Play, 
  Info, ChevronLeft, Youtube, Users, Video, ChevronDown,
  ToggleLeft, ToggleRight, Shield, Mail, Upload, FileText, CheckCircle, AlertCircle,
  Palette, Globe, Tv, ExternalLink, UserPlus, UserCheck, Send, MessageCircle, XCircle,
  DollarSign, Briefcase, Layers, Hash
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged, 
  signInWithCustomToken,
  signOut
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  onSnapshot, 
  query, 
  serverTimestamp,
  deleteDoc,
  getDoc,
  where,
  limit,
  addDoc,
  orderBy
} from 'firebase/firestore';

// --- Firebase Configuration ---
const firebaseConfig = JSON.parse(__firebase_config);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

// --- Constants & Utils ---
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

const TRANSLATIONS = {
  en: {
    home: "Home", diary: "My Diary", reviews: "Reviews", watchlist: "Watchlist", analytics: "Analytics",
    settings: "Settings", community: "Community", trending: "Trending Now", topRated: "Top Rated",
    upcoming: "Upcoming", nowPlaying: "Now Playing", onTheAir: "On The Air", popular: "Popular",
    recent: "Recent Activity", searchPlaceholder: "Search titles, people, genres...", importData: "Import Data",
    signOut: "Sign Out", general: "General", profile: "Profile", autoplay: "Autoplay Trailers",
    adultContent: "Adult Content", displayName: "Display Name", saveChanges: "Save Changes", cancel: "Cancel",
    watched: "Watched", markWatched: "Mark Watched", saveReview: "Save Review", writeReview: "Write your review...",
    starring: "Starring", directedBy: "Directed by", status: "Status", originalLang: "Original Language",
    share: "Share", communityReviews: "Community Reviews", noReviews: "No reviews yet. Be the first!",
    language: "Language", themeColor: "Theme Color", proPlan: "Pro Plan", guestUser: "Guest User",
    importComplete: "Import Complete", processing: "Processing...", availableOn: "Available on",
    buyRent: "Buy / Rent", streamNow: "Stream Now", movies: "Movies", series: "Series",
    friendRequests: "Friend Requests", friends: "Friends", accept: "Accept", decline: "Decline",
    message: "Message", addFriend: "Add Friend", requestSent: "Request Sent", typeMessage: "Type a message...",
    noFriends: "No friends yet. Add people from reviews!", noRequests: "No pending requests.",
    filterByRating: "Filter by rating", all: "All", budget: "Budget", revenue: "Revenue",
    originalTitle: "Original Title", production: "Production", seasons: "Seasons", episodes: "Episodes",
    genres: {
        28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime", 99: "Documentary", 
        18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History", 27: "Horror", 10402: "Music", 
        9648: "Mystery", 10749: "Romance", 878: "Sci-Fi", 10770: "TV Movie", 53: "Thriller", 
        10752: "War", 37: "Western", 10759: "Action & Adventure", 10762: "Kids", 10763: "News", 
        10764: "Reality", 10765: "Sci-Fi & Fantasy", 10766: "Soap", 10767: "Talk", 10768: "War & Politics"
    }
  },
  fr: {
    home: "Accueil", diary: "Mon Journal", reviews: "Critiques", watchlist: "À voir", analytics: "Statistiques",
    settings: "Paramètres", community: "Communauté", trending: "Tendances", topRated: "Mieux Notés",
    upcoming: "Prochainement", nowPlaying: "Au Cinéma", onTheAir: "À l'antenne", popular: "Populaires",
    recent: "Activité Récente", searchPlaceholder: "Rechercher titres, acteurs...", importData: "Importer Données",
    signOut: "Déconnexion", general: "Général", profile: "Profil", autoplay: "Lecture Auto",
    adultContent: "Contenu Adulte", displayName: "Nom d'affichage", saveChanges: "Enregistrer", cancel: "Annuler",
    watched: "Vu", markWatched: "Marquer comme vu", saveReview: "Publier", writeReview: "Écrivez votre critique...",
    starring: "Avec", directedBy: "Réalisé par", status: "Statut", originalLang: "Langue Originale",
    share: "Partager", communityReviews: "Avis de la Communauté", noReviews: "Aucun avis. Soyez le premier !",
    language: "Langue", themeColor: "Couleur du Thème", proPlan: "Plan Pro", guestUser: "Invité",
    importComplete: "Importation Terminée", processing: "Traitement...", availableOn: "Disponible sur",
    buyRent: "Achat / Location", streamNow: "Regarder maintenant", movies: "Films", series: "Séries",
    friendRequests: "Demandes d'amis", friends: "Amis", accept: "Accepter", decline: "Refuser",
    message: "Message", addFriend: "Ajouter", requestSent: "Envoyée", typeMessage: "Votre message...",
    noFriends: "Aucun ami. Ajoutez des gens depuis les avis !", noRequests: "Aucune demande en attente.",
    filterByRating: "Filtrer par note", all: "Tout", budget: "Budget", revenue: "Recettes",
    originalTitle: "Titre Original", production: "Production", seasons: "Saisons", episodes: "Épisodes",
    genres: {
        28: "Action", 12: "Aventure", 16: "Animation", 35: "Comédie", 80: "Crime", 99: "Documentaire", 
        18: "Drame", 10751: "Familial", 14: "Fantastique", 36: "Histoire", 27: "Horreur", 10402: "Musique", 
        9648: "Mystère", 10749: "Romance", 878: "Science-Fiction", 10770: "Téléfilm", 53: "Thriller", 
        10752: "Guerre", 37: "Western", 10759: "Action & Aventure", 10762: "Enfants", 10763: "News", 
        10764: "Téléréalité", 10765: "SF & Fantastique", 10766: "Soap", 10767: "Talk", 10768: "Guerre & Politique"
    }
  }
};

const GENRE_IDS = [28, 12, 16, 35, 80, 18, 14, 27, 9648, 10749, 878, 53, 10751, 99, 10759, 10765];

// --- Helper Functions ---
const parseCSV = (text) => {
  const lines = text.split('\n');
  const result = [];
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g, ''));
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const row = [];
    let insideQuote = false;
    let currentVal = '';
    for (const char of lines[i]) {
      if (char === '"') insideQuote = !insideQuote;
      else if (char === ',' && !insideQuote) {
        row.push(currentVal.trim());
        currentVal = '';
      } else currentVal += char;
    }
    row.push(currentVal.trim());
    if (row.length === headers.length) {
      const obj = {};
      headers.forEach((h, index) => obj[h] = row[index] ? row[index].replace(/^"|"$/g, '') : '');
      result.push(obj);
    }
  }
  return result;
};

const formatCurrency = (amount) => {
    if (!amount) return 'N/A';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
};

// --- Sub-components ---

const RatingStars = ({ rating, size = 4, interactive = false, onRate, primaryColor }) => {
  const [hover, setHover] = useState(0);
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className="flex space-x-1">
      {stars.map((star) => (
        <Star
          key={star}
          size={size * 4}
          style={{ 
             fill: (interactive ? hover || rating : rating) >= star ? primaryColor : 'transparent',
             color: (interactive ? hover || rating : rating) >= star ? primaryColor : '#52525b',
             filter: (interactive ? hover || rating : rating) >= star ? `drop-shadow(0 0 4px ${primaryColor}80)` : 'none'
          }}
          className={`transition-all duration-200 ${interactive ? 'cursor-pointer' : ''}`}
          onMouseEnter={() => interactive && setHover(star)}
          onMouseLeave={() => interactive && setHover(0)}
          onClick={() => interactive && onRate && onRate(star)}
        />
      ))}
    </div>
  );
};

const MovieCard = ({ movie, onClick, className = "", primaryColor }) => {
  const posterUrl = movie.poster_path ? `${TMDB_IMAGE_BASE}/w500${movie.poster_path}` : "https://via.placeholder.com/500x750/1c1c1c/525252?text=No+Image";
  const rating = movie.vote_average ? (movie.vote_average * 10).toFixed(0) : "N/A";
  const date = movie.release_date || movie.first_air_date;
  const year = date ? date.split('-')[0] : "Unknown";
  const title = movie.title || movie.name;

  return (
    <div onClick={() => onClick(movie)} className={`group relative flex-shrink-0 cursor-pointer transition-all duration-300 hover:scale-105 hover:z-20 ${className}`}>
      <div className="aspect-[2/3] rounded-md overflow-hidden shadow-xl bg-zinc-900 relative">
        <img src={posterUrl} alt={title} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity duration-300" onError={(e) => e.target.src = "https://via.placeholder.com/500x750/1c1c1c/525252?text=Error"} />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
          <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            <p className="text-white text-sm font-bold leading-tight line-clamp-2 drop-shadow-md mb-1">{title}</p>
            <div className="flex items-center justify-between">
               <span className="text-[10px] font-bold" style={{ color: '#4ade80' }}>{rating}% Match</span>
               <span className="text-zinc-300 text-[10px] border border-zinc-600 bg-black/50 px-1 rounded uppercase">{year}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Button = ({ children, variant = "primary", className = "", onClick, disabled, primaryColor }) => {
  const baseStyle = "px-5 py-2.5 rounded font-medium transition-all duration-200 flex items-center justify-center space-x-2";
  let style = {};
  let classes = className;
  if (variant === 'primary') {
    style = { backgroundColor: primaryColor, color: 'white', boxShadow: `0 10px 15px -3px ${primaryColor}30` };
    classes += " hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed";
  } else if (variant === 'secondary') {
    classes += " bg-white text-black hover:bg-zinc-200 font-bold";
  } else if (variant === 'ghost') {
    classes += " hover:bg-zinc-800/50 text-zinc-300";
  } else if (variant === 'outline') {
    classes += " border border-zinc-600 text-zinc-300 hover:border-zinc-400 hover:text-white bg-transparent";
  } else if (variant === 'glass') {
    classes += " bg-zinc-800/40 backdrop-blur-md border border-white/10 text-white hover:bg-zinc-700/50";
  } else if (variant === 'danger') {
    classes += " bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20";
  }
  return <button onClick={onClick} disabled={disabled} className={`${baseStyle} ${classes}`} style={style}>{children}</button>;
};

const Modal = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative w-full max-w-6xl max-h-[95vh] overflow-y-auto bg-[#141414] rounded-xl shadow-2xl border border-zinc-800 animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 scrollbar-hide">
        <button onClick={onClose} className="absolute top-4 right-4 z-20 p-2 bg-[#181818]/80 backdrop-blur rounded-full text-white hover:bg-[#2a2a2a] transition-colors border border-zinc-700"><X size={20} /></button>
        {children}
      </div>
    </div>
  );
};

// External Movie Details Component (Moved OUTSIDE App to allow proper hooks usage and avoid re-definition issues)
const MovieDetails = ({ movie, onClose, tmdbKey, userProfile, t, updateInteraction, userData, handlePersonClick, contentType, sendFriendRequest, user }) => {
    const [details, setDetails] = useState(movie);
    const [videoKey, setVideoKey] = useState(null);
    const [publicReviews, setPublicReviews] = useState([]);
    const [providers, setProviders] = useState(null);
    const [myReview, setMyReview] = useState("");
    
    const interaction = userData[movie.id] || {};

    useEffect(() => {
      const loadDetails = async () => {
        if (!movie.id || movie.mock || !tmdbKey) return;
        
        const isTv = movie.first_air_date !== undefined || movie.media_type === 'tv';
        const type = isTv ? 'tv' : 'movie';
        const langCode = userProfile.language === 'fr' ? 'fr-FR' : 'en-US';

        try {
            const res = await fetch(`${TMDB_BASE_URL}/${type}/${movie.id}?api_key=${tmdbKey}&language=${langCode}&append_to_response=credits,videos,watch/providers`);
            if (!res.ok) throw new Error("API Error");
            const data = await res.json();
            
            setDetails(prev => ({ ...prev, ...data, media_type: type }));
            const trailer = data.videos?.results?.find(v => v.type === 'Trailer' && v.site === 'YouTube');
            if (trailer) setVideoKey(trailer.key);
            
            const region = userProfile.language === 'fr' ? 'FR' : 'US';
            const watchData = data['watch/providers']?.results?.[region];
            if (watchData) setProviders(watchData);
        } catch(err) { console.error(err); }
        
        // Fetch Public Reviews
        try {
           const reviewsRef = collection(db, 'artifacts', appId, 'public', 'data', 'reviews');
           const q = query(reviewsRef, where("movieId", "==", Number(movie.id)), limit(10));
           const snapshot = await getDocs(q);
           const reviews = [];
           snapshot.forEach(doc => reviews.push(doc.data()));
           setPublicReviews(reviews);
        } catch(e) { console.log("Public reviews error", e); }
      };
      loadDetails();
      setMyReview(interaction.review || "");
    }, [movie.id, tmdbKey, userProfile.language]);

    const director = details.credits?.crew?.find(c => c.job === 'Director');
    const cast = details.credits?.cast?.slice(0, 8).map(c => ({ name: c.name, id: c.id })) || [];
    const backdropUrl = details.backdrop_path ? `${TMDB_IMAGE_BASE}/w1280${details.backdrop_path}` : details.backdrop;
    const title = details.title || details.name;
    const date = details.release_date || details.first_air_date;
    const isTv = details.media_type === 'tv' || details.first_air_date;

    return (
      <Modal isOpen={true} onClose={onClose}>
        <div className="flex flex-col md:flex-row min-h-[700px] bg-[#141414]">
          {videoKey && <div className="md:hidden w-full aspect-video bg-black"><iframe width="100%" height="100%" src={`https://www.youtube.com/embed/${videoKey}`} frameBorder="0" allowFullScreen></iframe></div>}
          {!videoKey && <div className="md:hidden w-full h-56 bg-zinc-900 relative"><img src={backdropUrl} className="w-full h-full object-cover" /></div>}

          <div className="p-8 md:w-2/3 space-y-8 order-2 md:order-1 overflow-y-auto custom-scrollbar">
            <div>
              <h2 className="text-5xl md:text-6xl font-black text-white leading-none mb-4 tracking-tight">{title}</h2>
              <div className="flex items-center gap-4 text-zinc-400 text-sm font-medium flex-wrap">
                 <span className="font-bold flex items-center gap-1" style={{ color: userProfile.primaryColor }}><TrendingUp size={14} /> 98% Match</span>
                 <span>{date?.split('-')[0]}</span>
                 {director && <span className="hover:text-white cursor-pointer border-b border-transparent hover:border-zinc-500 transition-all" onClick={() => handlePersonClick({ id: director.id, name: director.name, known_for_department: 'Directing' })}>{director.name}</span>}
              </div>
            </div>
            
            {videoKey && <div className="hidden md:block w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl border border-zinc-800"><iframe width="100%" height="100%" src={`https://www.youtube.com/embed/${videoKey}?rel=0`} frameBorder="0" allowFullScreen></iframe></div>}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
               {details.original_title && <div className="bg-zinc-900/30 p-3 rounded-lg border border-zinc-800/50"><p className="text-xs text-zinc-500 uppercase">{t('originalTitle')}</p><p className="text-sm text-white font-bold truncate" title={details.original_title}>{details.original_title}</p></div>}
               {!isTv && details.budget > 0 && <div className="bg-zinc-900/30 p-3 rounded-lg border border-zinc-800/50"><p className="text-xs text-zinc-500 uppercase flex items-center gap-1"><DollarSign size={10} /> {t('budget')}</p><p className="text-sm text-white font-bold">{formatCurrency(details.budget)}</p></div>}
               {!isTv && details.revenue > 0 && <div className="bg-zinc-900/30 p-3 rounded-lg border border-zinc-800/50"><p className="text-xs text-zinc-500 uppercase flex items-center gap-1"><DollarSign size={10} /> {t('revenue')}</p><p className="text-sm text-white font-bold">{formatCurrency(details.revenue)}</p></div>}
               {isTv && <><div className="bg-zinc-900/30 p-3 rounded-lg border border-zinc-800/50"><p className="text-xs text-zinc-500 uppercase flex items-center gap-1"><Layers size={10} /> {t('seasons')}</p><p className="text-sm text-white font-bold">{details.number_of_seasons}</p></div><div className="bg-zinc-900/30 p-3 rounded-lg border border-zinc-800/50"><p className="text-xs text-zinc-500 uppercase flex items-center gap-1"><Hash size={10} /> {t('episodes')}</p><p className="text-sm text-white font-bold">{details.number_of_episodes}</p></div></>}
               {details.production_companies?.length > 0 && <div className="col-span-2 bg-zinc-900/30 p-3 rounded-lg border border-zinc-800/50"><p className="text-xs text-zinc-500 uppercase flex items-center gap-1"><Briefcase size={10} /> {t('production')}</p><p className="text-sm text-white truncate">{details.production_companies.map(c => c.name).join(', ')}</p></div>}
            </div>

            {providers && (
               <div className="bg-zinc-900/30 p-4 rounded-xl border border-zinc-800/50">
                  <div className="flex items-center justify-between mb-3">
                     <h3 className="text-white font-bold flex items-center gap-2"><Tv size={18} style={{ color: userProfile.primaryColor }}/> {t('availableOn')}</h3>
                     <a href={providers.link} target="_blank" rel="noreferrer" className="text-xs text-zinc-500 hover:text-white flex items-center gap-1">TMDB <ExternalLink size={10} /></a>
                  </div>
                  {providers.flatrate ? <div className="flex gap-3 flex-wrap">{providers.flatrate.map(p => <img key={p.provider_id} src={`${TMDB_IMAGE_BASE}/original${p.logo_path}`} alt={p.provider_name} title={p.provider_name} className="w-10 h-10 rounded-lg shadow-md cursor-pointer hover:scale-110 transition-transform" />)}</div> : providers.buy || providers.rent ? <div className="flex flex-col gap-2"><p className="text-xs text-zinc-500">{t('buyRent')}</p><div className="flex gap-3 flex-wrap">{(providers.buy || providers.rent || []).slice(0, 5).map(p => <img key={p.provider_id} src={`${TMDB_IMAGE_BASE}/original${p.logo_path}`} alt={p.provider_name} title={p.provider_name} className="w-10 h-10 rounded-lg shadow-md cursor-pointer hover:scale-110 transition-transform" />)}</div></div> : <p className="text-zinc-500 text-sm">Not available to stream.</p>}
               </div>
            )}

            <p className="text-zinc-200 text-lg leading-relaxed font-light">{details.overview}</p>

            <div className="bg-[#181818] p-6 rounded-xl border border-zinc-800 shadow-inner">
               <div className="flex flex-wrap gap-4 mb-8">
                 <Button variant={interaction.watched ? "primary" : "secondary"} onClick={() => updateInteraction(movie.id, { watched: !interaction.watched })} primaryColor={userProfile.primaryColor}>{interaction.watched ? t('watched') : t('markWatched')}</Button>
                 <Button variant="ghost" onClick={() => updateInteraction(movie.id, { liked: !interaction.liked })} className={interaction.liked ? "text-current" : ""} style={{ color: interaction.liked ? userProfile.primaryColor : undefined }} primaryColor={userProfile.primaryColor}><Heart size={24} style={{ fill: interaction.liked ? userProfile.primaryColor : 'none' }} /></Button>
                 <Button variant="ghost" onClick={() => updateInteraction(movie.id, { watchlist: !interaction.watchlist })} className={interaction.watchlist ? "text-blue-400 bg-blue-500/10" : ""} primaryColor={userProfile.primaryColor}><Plus size={24} /></Button>
               </div>
               <div className="space-y-6 border-t border-zinc-800 pt-6">
                 <div>
                   <label className="block text-zinc-500 text-xs uppercase font-bold mb-3 tracking-widest">Your Rating</label>
                   <RatingStars rating={interaction.rating || 0} size={8} interactive onRate={(r) => updateInteraction(movie.id, { rating: r })} primaryColor={userProfile.primaryColor} />
                 </div>
                 <div>
                    <label className="block text-zinc-500 text-xs uppercase font-bold mb-3 tracking-widest">Review</label>
                    <textarea className="w-full bg-black border border-zinc-700 rounded-lg p-4 text-white text-sm focus:border-current focus:outline-none min-h-[100px] resize-none font-light" style={{ borderColor: 'transparent' }} placeholder={t('writeReview')} value={myReview} onChange={(e) => setMyReview(e.target.value)} />
                    {myReview !== interaction.review && <div className="flex justify-end mt-3"><Button variant="primary" className="py-1 text-sm px-6" onClick={() => updateInteraction(movie.id, { review: myReview })} primaryColor={userProfile.primaryColor}><Save size={14} /> {t('saveReview')}</Button></div>}
                 </div>
               </div>
            </div>

            <div>
               <h3 className="text-white font-bold mb-4 flex items-center gap-2 text-sm uppercase tracking-widest">{t('starring')}</h3>
               <div className="flex gap-3 flex-wrap">
                  {cast.map(actor => <button key={actor.id} onClick={() => handlePersonClick({ id: actor.id, name: actor.name })} className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-1.5 rounded-full text-sm text-zinc-300 hover:text-white transition-colors flex items-center gap-2"><User size={12} /> {actor.name}</button>)}
               </div>
            </div>

            <div className="pt-8 border-t border-zinc-800">
               <h3 className="text-white font-bold mb-6 flex items-center gap-2 text-xl"><Users size={20} style={{ color: userProfile.primaryColor }} /> {t('communityReviews')}</h3>
               {publicReviews.length === 0 ? <div className="text-zinc-500 italic p-4 bg-zinc-900/30 rounded-lg">{t('noReviews')}</div> : (
                  <div className="space-y-4">
                     {publicReviews.map((rev, idx) => (
                        <div key={idx} className="bg-zinc-900/40 p-4 rounded-xl border border-zinc-800/50">
                           <div className="flex justify-between items-start mb-2">
                              <div className="flex items-center gap-2">
                                 <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: userProfile.primaryColor }}>{rev.userDisplayName?.charAt(0) || "U"}</div>
                                 <span className="text-sm font-bold text-zinc-300">{rev.userDisplayName || "User"}</span>
                              </div>
                              <div className="flex items-center gap-3">
                                 <RatingStars rating={rev.rating} size={3} primaryColor={userProfile.primaryColor} />
                                 {rev.userId !== user?.uid && <button onClick={() => sendFriendRequest(rev.userId, rev.userDisplayName)} className="text-xs flex items-center gap-1 bg-zinc-800 hover:bg-zinc-700 px-2 py-1 rounded text-zinc-300"><UserPlus size={12} /> {t('addFriend')}</button>}
                              </div>
                           </div>
                           <p className="text-zinc-300 text-sm leading-relaxed pl-10">{rev.review}</p>
                        </div>
                     ))}
                  </div>
               )}
            </div>
          </div>

          <div className="md:w-1/3 bg-[#000000] p-8 md:border-l border-zinc-800 order-1 md:order-2 flex flex-col items-center text-center">
             <div className="sticky top-8 w-full flex flex-col items-center">
               <img src={details.poster_path ? `${TMDB_IMAGE_BASE}/w500${details.poster_path}` : "https://via.placeholder.com/200"} className="w-64 rounded-lg shadow-2xl mb-8 border border-zinc-800" />
               <div className="w-full space-y-4 text-left bg-zinc-900/50 p-4 rounded-lg border border-zinc-800/50">
                 <div className="flex justify-between items-center py-2 border-b border-zinc-800/50"><span className="text-zinc-500 text-sm font-medium">TMDB Score</span><div className="flex items-center gap-1 text-white font-bold text-lg"><Star size={16} className="fill-yellow-500 text-yellow-500" />{details.vote_average ? details.vote_average.toFixed(1) : "N/A"}</div></div>
                 <div className="flex justify-between items-center py-2 border-b border-zinc-800/50"><span className="text-zinc-500 text-sm font-medium">{t('status')}</span><span className="text-zinc-300 text-sm bg-zinc-800 px-2 py-0.5 rounded">{details.status || "Released"}</span></div>
                 <div className="flex justify-between items-center py-2"><span className="text-zinc-500 text-sm font-medium">{t('originalLang')}</span><span className="text-zinc-300 text-sm uppercase">{details.original_language}</span></div>
               </div>
             </div>
          </div>
        </div>
      </Modal>
    );
};

// --- Main Application ---

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("home");
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchFilter, setSearchFilter] = useState("multi");
  const [tmdbKey] = useState("391521b5362d233e7fbcb45c77839afa"); 
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [userProfile, setUserProfile] = useState({ displayName: "Guest User", autoplay: true, adultContent: false, primaryColor: "#dc2626", language: "en" });
  
  const [importStatus, setImportStatus] = useState("idle");
  const [importProgress, setImportProgress] = useState(0);
  const [importTotal, setImportTotal] = useState(0);
  const [importLog, setImportLog] = useState([]);

  const [trendingMovies, setTrendingMovies] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [nowPlaying, setNowPlaying] = useState([]);
  const [gridMovies, setGridMovies] = useState([]);
  const [sectionTitle, setSectionTitle] = useState("Trending Now");
  const [contentType, setContentType] = useState("movie");
  const [loading, setLoading] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [diaryRatingFilter, setDiaryRatingFilter] = useState(null);
  
  const [userData, setUserData] = useState({}); 
  
  const [friends, setFriends] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [messageInput, setMessageInput] = useState("");

  const t = (key) => TRANSLATIONS[userProfile.language][key] || key;
  const tGenre = (id) => TRANSLATIONS[userProfile.language].genres[id] || "Unknown";

  useEffect(() => {
    const initAuth = async () => {
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        await signInWithCustomToken(auth, __initial_auth_token);
      } else {
        await signInAnonymously(auth);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
       setUser(u);
       if(u) {
          try {
             const docRef = doc(db, 'artifacts', appId, 'users', u.uid, 'settings', 'profile');
             const docSnap = await getDoc(docRef);
             if (docSnap.exists()) {
                setUserProfile(prev => ({...prev, ...docSnap.data()}));
             }
          } catch(e) { console.log("No existing settings", e); }
       }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const qMovies = collection(db, 'artifacts', appId, 'users', user.uid, 'movies');
    const unsubMovies = onSnapshot(qMovies, (snapshot) => {
      const data = {};
      snapshot.forEach(doc => { data[doc.id] = doc.data(); });
      setUserData(data);
    });
    const qFriends = query(collection(db, 'artifacts', appId, 'public', 'data', 'friendships'), where('users', 'array-contains', user.uid));
    const unsubFriends = onSnapshot(qFriends, (snapshot) => {
       const f = [];
       snapshot.forEach(doc => {
          const data = doc.data();
          const friendId = data.users.find(id => id !== user.uid);
          const friendName = data.displayNames[friendId] || "User";
          f.push({ id: friendId, name: friendName, chatId: doc.id });
       });
       setFriends(f);
    });
    const qRequests = query(collection(db, 'artifacts', appId, 'public', 'data', 'friend_requests'), where('to', '==', user.uid), where('status', '==', 'pending'));
    const unsubRequests = onSnapshot(qRequests, (snapshot) => {
       const r = [];
       snapshot.forEach(doc => r.push({ id: doc.id, ...doc.data() }));
       setFriendRequests(r);
    });
    return () => { unsubMovies(); unsubFriends(); unsubRequests(); };
  }, [user]);

  useEffect(() => {
     if (!activeChat) return;
     const qMessages = query(collection(db, 'artifacts', appId, 'public', 'data', 'chats', activeChat.chatId, 'messages'), orderBy('timestamp', 'asc'));
     const unsub = onSnapshot(qMessages, (snapshot) => {
        const msgs = [];
        snapshot.forEach(doc => msgs.push(doc.data()));
        setChatMessages(msgs);
     });
     return () => unsub();
  }, [activeChat]);

  const fetchTMDB = useCallback(async (endpoint, params = {}) => {
    if (!tmdbKey) return null;
    const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
    url.searchParams.append('api_key', tmdbKey);
    const langCode = userProfile.language === 'fr' ? 'fr-FR' : 'en-US';
    url.searchParams.append('language', langCode);
    Object.keys(params).forEach(key => url.searchParams.append(key, params[key]));
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('API Request Failed');
      return await res.json();
    } catch (err) { return null; }
  }, [tmdbKey, userProfile.language]);

  useEffect(() => {
    const loadData = async () => {
      if (!tmdbKey) return;
      setLoading(true);
      const endpoint = contentType === 'tv' ? '/trending/tv/week' : '/trending/movie/week';
      const trendingData = await fetchTMDB(endpoint);
      if (trendingData && trendingData.results) {
        setTrendingMovies(trendingData.results);
        setGridMovies(trendingData.results);
        setSectionTitle(t('trending'));
      }
      const topRatedData = await fetchTMDB(`/${contentType}/top_rated`);
      if (topRatedData && topRatedData.results) setTopRated(topRatedData.results);
      const upcomingEndpoint = contentType === 'tv' ? '/tv/on_the_air' : '/movie/upcoming';
      const upcomingData = await fetchTMDB(upcomingEndpoint);
      if (upcomingData && upcomingData.results) setUpcoming(upcomingData.results);
      const nowPlayingEndpoint = contentType === 'tv' ? '/tv/airing_today' : '/movie/now_playing';
      const nowPlayingData = await fetchTMDB(nowPlayingEndpoint);
      if (nowPlayingData && nowPlayingData.results) setNowPlaying(nowPlayingData.results);
      setLoading(false);
    };
    loadData();
  }, [tmdbKey, fetchTMDB, userProfile.language, contentType]); 

  useEffect(() => {
    if (trendingMovies.length <= 1 || !userProfile.autoplay) return; 
    const interval = setInterval(() => setHeroIndex(prev => (prev + 1) % Math.min(trendingMovies.length, 5)), 8000);
    return () => clearInterval(interval);
  }, [trendingMovies, userProfile.autoplay]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!searchQuery.trim()) { setSearchResults([]); return; }
      setLoading(true);
      const endpoint = searchFilter === 'multi' ? '/search/multi' : searchFilter === 'movie' ? '/search/movie' : '/search/person';
      const params = { query: searchQuery };
      if (!userProfile.adultContent) params.include_adult = false;
      const data = await fetchTMDB(endpoint, params);
      if (data && data.results) {
        let filtered = data.results;
        if (searchFilter === 'multi') filtered = data.results.filter(item => item.media_type === 'movie' || item.media_type === 'person' || item.media_type === 'tv');
        setSearchResults(filtered.slice(0, 10)); 
      }
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery, searchFilter, tmdbKey, fetchTMDB, userProfile.adultContent]);

  const handleSaveSettings = async () => {
    if (user) {
      const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'profile');
      await setDoc(docRef, userProfile, { merge: true });
    }
    setIsSettingsOpen(false);
  };

  const handleSignOut = async () => {
     await signOut(auth);
     window.location.reload();
  };

  const handleTabChange = (tab, type = 'movie') => {
     setActiveTab(tab);
     if (tab === 'home' && type !== contentType) {
        setContentType(type); 
        setSelectedGenre(null);
     }
  };

  const sendFriendRequest = async (targetUid, targetName) => {
     if (!user || targetUid === user.uid) return;
     const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'friend_requests'), where('from', '==', user.uid), where('to', '==', targetUid));
     const snap = await getDocs(q);
     if (!snap.empty) return; 
     await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'friend_requests'), { from: user.uid, fromName: userProfile.displayName, to: targetUid, toName: targetName, status: 'pending', timestamp: serverTimestamp() });
     alert(t('requestSent'));
  };

  const acceptFriendRequest = async (request) => {
     const chatId = [user.uid, request.from].sort().join('_');
     await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'friendships', chatId), { users: [user.uid, request.from], displayNames: { [user.uid]: userProfile.displayName, [request.from]: request.fromName }, timestamp: serverTimestamp() });
     await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'friend_requests', request.id));
  };

  const sendMessage = async () => {
     if (!messageInput.trim() || !activeChat) return;
     await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'chats', activeChat.chatId, 'messages'), { text: messageInput, sender: user.uid, timestamp: serverTimestamp() });
     setMessageInput("");
  };

  const updateInteraction = async (movieId, updates) => {
    if (!user || !movieId) return;
    const movieRef = doc(db, 'artifacts', appId, 'users', user.uid, 'movies', String(movieId));
    const currentData = userData[movieId] || {};
    const newData = { ...currentData, ...updates, movieTitle: selectedMovie?.title || selectedMovie?.name || currentData.movieTitle || updates.movieTitle || "Unknown", posterPath: selectedMovie?.poster_path || currentData.posterPath || updates.posterPath || null, year: selectedMovie?.release_date || selectedMovie?.first_air_date || currentData.year || updates.year || null, timestamp: serverTimestamp() };
    await setDoc(movieRef, newData, { merge: true });
    if (updates.rating || updates.review) {
       const publicReviewRef = doc(db, 'artifacts', appId, 'public', 'data', 'reviews', `${movieId}_${user.uid}`);
       await setDoc(publicReviewRef, { movieId: Number(movieId), userId: user.uid, userDisplayName: userProfile.displayName, rating: updates.rating || currentData.rating || 0, review: updates.review || currentData.review || "", timestamp: serverTimestamp(), movieTitle: newData.movieTitle }, { merge: true });
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => { const text = evt.target.result; const data = parseCSV(text); if (data.length > 0) processImport(data); };
    reader.readAsText(file);
  };

  const processImport = async (rows) => {
    setImportStatus("processing"); setImportTotal(rows.length); setImportProgress(0); setImportLog([]);
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const title = row['name'] || row['Title'];
      const year = row['year'] || row['Year'];
      const rating = row['rating'] || row['Rating'];
      const review = row['review'] || row['Review'];
      if (!title) continue;
      try {
        const searchRes = await fetchTMDB('/search/movie', { query: title, year: year, include_adult: false });
        if (searchRes && searchRes.results && searchRes.results.length > 0) {
          const movie = searchRes.results[0];
          const numRating = rating ? Math.round(parseFloat(rating)) : 0;
          await updateInteraction(movie.id, { watched: true, rating: numRating, review: review || "", movieTitle: movie.title, posterPath: movie.poster_path, year: movie.release_date });
          setImportLog(prev => [`✅ Imported: ${title}`, ...prev].slice(0, 50));
        } else { setImportLog(prev => [`⚠️ Not Found: ${title}`, ...prev].slice(0, 50)); }
      } catch (err) { setImportLog(prev => [`❌ Error: ${title}`, ...prev].slice(0, 50)); }
      setImportProgress(i + 1); await new Promise(r => setTimeout(r, 200)); 
    }
    setImportStatus("completed");
  };

  const handleFullSearch = async (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
       setLoading(true);
       const endpoint = searchFilter === 'multi' ? '/search/multi' : searchFilter === 'movie' ? '/search/movie' : '/search/person';
       const params = { query: searchQuery };
       if (!userProfile.adultContent) params.include_adult = false;
       const data = await fetchTMDB(endpoint, params);
       if (data && data.results) {
         let results = data.results;
         if (searchFilter === 'multi') results = results.filter(item => item.media_type === 'movie' || item.media_type === 'tv');
         setGridMovies(results.filter(r => r.media_type !== 'person')); 
         setSectionTitle(`Search Results: "${searchQuery}"`);
         setSearchQuery(""); setActiveTab('home');
       }
       setLoading(false);
    }
  };

  const handlePersonClick = async (person) => {
    setSearchQuery(""); setSelectedMovie(null); setActiveTab('home'); 
    if (!tmdbKey) return;
    setLoading(true);
    const data = await fetchTMDB(`/person/${person.id}/movie_credits`);
    if (data) {
      let movies = [];
      if (person.known_for_department === 'Directing' || (data.crew && data.crew.some(c => c.job === 'Director'))) {
         movies = data.crew.filter(c => c.job === 'Director');
         setSectionTitle(`${t('directedBy')} ${person.name}`);
      } else {
         movies = data.cast;
         setSectionTitle(`${t('starring')} ${person.name}`);
      }
      const sorted = movies.sort((a, b) => b.popularity - a.popularity);
      const uniqueMovies = Array.from(new Map(sorted.map(m => [m.id, m])).values());
      setGridMovies(uniqueMovies);
    }
    setLoading(false);
  };

  const watchlistMovies = useMemo(() => Object.entries(userData).filter(([_, data]) => data.watchlist).map(([id, data]) => ({ id: Number(id), title: data.movieTitle, poster_path: data.posterPath, vote_average: data.rating ? data.rating * 2 : 0 })), [userData]);
  const diaryEntries = useMemo(() => Object.entries(userData).filter(([_, data]) => data.watched).sort((a, b) => (b[1].timestamp?.seconds || 0) - (a[1].timestamp?.seconds || 0)), [userData]);
  const stats = useMemo(() => {
    const watched = Object.values(userData).filter(d => d.watched);
    const ratings = watched.filter(d => d.rating > 0).map(d => d.rating);
    const avgRating = ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : 0;
    return { count: watched.length, thisYear: watched.length, hours: (watched.length * 2), reviews: watched.filter(d => d.review).length, avgRating };
  }, [userData]);
  const filteredGridMovies = useMemo(() => {
    if (!selectedGenre) return gridMovies;
    return gridMovies.filter(m => m.genre_ids?.includes(selectedGenre));
  }, [gridMovies, selectedGenre]);

  const MovieRow = ({ title, movies }) => {
    if (!movies || movies.length === 0) return null;
    return (
      <section className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2 px-1">{title} <ChevronRight size={20} style={{ color: userProfile.primaryColor }} /></h2>
        <div className="flex space-x-4 overflow-x-auto pb-4 scrollbar-hide px-1">{movies.map(movie => <MovieCard key={movie.id} movie={movie} onClick={setSelectedMovie} className="w-36 md:w-44 flex-shrink-0" primaryColor={userProfile.primaryColor} />)}</div>
      </section>
    );
  };

  // Render Functions (Fixed Scope Issues)
  const renderHome = () => (
    <div className="space-y-8 pb-20">
      {trendingMovies.length > 0 && (
        <div className="relative h-[65vh] w-full rounded-2xl overflow-hidden shadow-2xl mt-4 border border-zinc-800/50 group mb-10">
          <div className="absolute inset-0 bg-black"><img key={heroIndex} src={trendingMovies[heroIndex]?.backdrop_path ? `${TMDB_IMAGE_BASE}/original${trendingMovies[heroIndex].backdrop_path}` : "https://via.placeholder.com/1200x600"} alt="Hero" className="w-full h-full object-cover animate-in fade-in duration-1000 opacity-60"/></div>
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent z-10" />
          <div className="absolute inset-0 z-20 flex flex-col justify-center p-8 md:p-16 max-w-4xl mt-12">
            <div className="flex items-center gap-3 mb-6 animate-in slide-in-from-left-4 duration-700 delay-100"><div className="text-white text-xs font-bold px-2 py-1 rounded-sm shadow-lg" style={{ backgroundColor: userProfile.primaryColor }}>TOP 10</div><span className="text-zinc-300 font-bold tracking-[0.2em] text-sm uppercase border-l border-zinc-500 pl-3">{t('trending')}</span></div>
            <h1 className="text-5xl md:text-7xl font-black text-white mb-6 drop-shadow-2xl leading-[0.9] animate-in slide-in-from-left-4 duration-700 delay-200 line-clamp-2">{trendingMovies[heroIndex]?.title || trendingMovies[heroIndex]?.name}</h1>
            <p className="text-zinc-200 text-lg md:text-xl line-clamp-3 mb-10 drop-shadow-md font-medium max-w-2xl animate-in slide-in-from-left-4 duration-700 delay-300 text-shadow-sm">{trendingMovies[heroIndex]?.overview}</p>
            <div className="flex space-x-4 animate-in slide-in-from-bottom-4 duration-700 delay-400">
              <Button variant="secondary" primaryColor={userProfile.primaryColor} onClick={() => setSelectedMovie(trendingMovies[heroIndex])}><Play className="fill-black" size={24} /><span>Play Trailer</span></Button>
              <Button variant="glass" primaryColor={userProfile.primaryColor} onClick={() => setSelectedMovie(trendingMovies[heroIndex])}><Info size={24} /><span>More Info</span></Button>
            </div>
          </div>
          <div className="absolute bottom-8 right-8 flex gap-2 z-30">{trendingMovies.slice(0, 5).map((_, idx) => <div key={idx} className={`h-1 rounded-full transition-all duration-300 ${idx === heroIndex ? "w-8 bg-white" : "w-4 bg-white/30"}`} />)}</div>
        </div>
      )}
      <div className="sticky top-[88px] z-20 bg-[#141414]/95 backdrop-blur py-4 -mx-8 px-8 border-b border-zinc-800/50 mb-6">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide"><button onClick={() => setSelectedGenre(null)} className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all ${!selectedGenre ? "bg-white text-black" : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"}`}>All Genres</button>{GENRE_IDS.map(id => <button key={id} onClick={() => setSelectedGenre(id)} className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all ${selectedGenre === id ? "bg-white text-black" : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"}`}>{tGenre(id)}</button>)}</div>
      </div>
      {selectedGenre ? (
        <section>
          <div className="flex items-center justify-between mb-6"><h2 className="text-xl font-bold text-white flex items-center gap-2">{tGenre(selectedGenre)} {contentType === 'tv' ? t('series') : t('movies')}<ChevronRight size={20} style={{ color: userProfile.primaryColor }} /></h2><Button variant="ghost" className="text-xs h-8" onClick={() => setSelectedGenre(null)} primaryColor={userProfile.primaryColor}>Reset</Button></div>
          {filteredGridMovies.length === 0 ? <div className="h-40 flex items-center justify-center text-zinc-500">No movies found.</div> : <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">{filteredGridMovies.map(movie => <MovieCard key={movie.id} movie={movie} onClick={setSelectedMovie} className="w-full" primaryColor={userProfile.primaryColor} />)}</div>}
        </section>
      ) : (
        <>
          <MovieRow title={t('trending')} movies={trendingMovies} />
          <MovieRow title={t('topRated')} movies={topRated} />
          <MovieRow title={t('nowPlaying')} movies={nowPlaying} />
          <MovieRow title={contentType === 'tv' ? t('onTheAir') : t('upcoming')} movies={upcoming} />
          <section>
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2 mt-8">{t('recent')}</h2>
            {diaryEntries.length === 0 ? <div className="text-zinc-500 italic">No recent activity.</div> : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {diaryEntries.slice(0, 3).map(([id, data]) => (
                  <div key={id} className="bg-[#181818] p-4 rounded-lg border border-zinc-800 flex gap-4 items-start hover:bg-[#202020] transition-colors group">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shadow-lg" style={{ backgroundColor: userProfile.primaryColor }}>U</div>
                    <div className="flex-1 min-w-0"><p className="text-xs text-zinc-400 uppercase tracking-wide"><span className="text-white font-bold">You</span> watched</p><h4 className="text-white font-bold mt-1 truncate text-lg" style={{ color: userProfile.primaryColor }}>{data.movieTitle}</h4><div className="flex mt-2 mb-2"><RatingStars rating={data.rating || 0} size={3} primaryColor={userProfile.primaryColor} /></div></div>
                    {data.posterPath && <img src={`${TMDB_IMAGE_BASE}/w200${data.posterPath}`} className="w-12 h-18 object-cover rounded-sm ml-auto border border-zinc-700" alt="poster" />}
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );

  const renderDiary = () => {
    const filteredDiary = diaryRatingFilter === null ? diaryEntries : diaryEntries.filter(([_, data]) => Math.round(data.rating || 0) === diaryRatingFilter);
    return (
        <div className="space-y-8">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <h2 className="text-3xl font-black text-white tracking-tight">{t('diary')}</h2>
            <div className="flex items-center gap-4">
                <div className="flex items-center bg-zinc-900 rounded-lg p-1 border border-zinc-800">
                    <button onClick={() => setDiaryRatingFilter(null)} className={`px-3 py-1 rounded text-xs font-bold transition-colors ${diaryRatingFilter === null ? 'bg-white text-black' : 'text-zinc-500 hover:text-white'}`}>{t('all')}</button>
                    {[5, 4, 3, 2, 1].map(star => <button key={star} onClick={() => setDiaryRatingFilter(star === diaryRatingFilter ? null : star)} className={`px-2 py-1 rounded text-xs font-bold flex items-center gap-1 transition-colors ${diaryRatingFilter === star ? 'text-white bg-zinc-800' : 'text-zinc-500 hover:text-white'}`}>{star} <Star size={10} className={diaryRatingFilter === star ? "fill-current" : ""} /></button>)}
                </div>
                <div className="text-zinc-500 font-mono text-sm">{filteredDiary.length} FILMS</div>
            </div>
          </div>
          {filteredDiary.length === 0 ? <div className="text-center py-20 text-zinc-500">{diaryEntries.length === 0 ? "No films yet." : "No films found with this rating."}</div> : (
            <div className="relative border-l border-zinc-800 ml-4 space-y-8 pl-8">
              {filteredDiary.map(([id, data]) => (
                <div key={id} className="relative group">
                  <div className="absolute -left-[37px] top-0 w-3 h-3 rounded-full ring-4 ring-[#141414]" style={{ backgroundColor: userProfile.primaryColor }} />
                  <div className="flex flex-col md:flex-row gap-6 bg-[#181818] p-6 rounded-xl border border-zinc-800 hover:border-zinc-600 transition-all">
                    <div className="flex-shrink-0 w-24 cursor-pointer" onClick={() => setSelectedMovie({ id: Number(id), title: data.movieTitle, poster_path: data.posterPath, release_date: data.year })}><img src={data.posterPath ? `${TMDB_IMAGE_BASE}/w200${data.posterPath}` : "https://via.placeholder.com/150"} className="w-full rounded shadow-lg" alt="" /></div>
                    <div className="flex-1"><h3 className="text-2xl font-bold text-white mb-1">{data.movieTitle}</h3><div className="flex items-center gap-4 mb-4 mt-2"><RatingStars rating={data.rating || 0} size={4} primaryColor={userProfile.primaryColor} />{data.liked && <Heart size={18} style={{ fill: userProfile.primaryColor, color: userProfile.primaryColor }} />}</div><p className="text-zinc-300 leading-relaxed font-light">{data.review || <span className="text-zinc-600 italic">No review.</span>}</p></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
    );
  };

  const renderCommunity = () => (
     <div className="space-y-8 h-full flex flex-col">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4"><h2 className="text-3xl font-black text-white tracking-tight">{t('community')}</h2></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0">
           <div className="lg:col-span-1 space-y-6 overflow-y-auto pr-2">
              <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800"><h3 className="font-bold text-white mb-4 flex items-center gap-2"><UserPlus size={18} style={{ color: userProfile.primaryColor }} /> {t('friendRequests')}</h3>{friendRequests.length === 0 ? <p className="text-zinc-500 text-sm">{t('noRequests')}</p> : <div className="space-y-3">{friendRequests.map(req => <div key={req.id} className="flex items-center justify-between bg-black/50 p-3 rounded-lg"><div><p className="text-white text-sm font-bold">{req.fromName}</p><p className="text-xs text-zinc-500">sent a request</p></div><div className="flex gap-2"><button onClick={() => acceptFriendRequest(req)} className="p-1.5 bg-green-500/20 text-green-500 rounded hover:bg-green-500/30"><CheckCircle size={16}/></button><button className="p-1.5 bg-red-500/20 text-red-500 rounded hover:bg-red-500/30"><X size={16}/></button></div></div>)}</div>}</div>
              <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800"><h3 className="font-bold text-white mb-4 flex items-center gap-2"><Users size={18} style={{ color: userProfile.primaryColor }} /> {t('friends')}</h3>{friends.length === 0 ? <p className="text-zinc-500 text-sm">{t('noFriends')}</p> : <div className="space-y-2">{friends.map(friend => <div key={friend.id} onClick={() => setActiveChat(friend)} className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${activeChat?.id === friend.id ? 'bg-white/10 border border-white/20' : 'hover:bg-white/5 border border-transparent'}`}><div className="w-10 h-10 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-900 flex items-center justify-center font-bold text-white">{friend.name.charAt(0)}</div><div className="flex-1"><p className="text-white font-medium">{friend.name}</p><p className="text-xs text-zinc-500">Online</p></div><MessageCircle size={16} className="text-zinc-500" /></div>)}</div>}</div>
           </div>
           <div className="lg:col-span-2 bg-zinc-900/30 rounded-2xl border border-zinc-800 flex flex-col overflow-hidden h-[600px]">
              {activeChat ? (
                 <>
                    <div className="p-4 border-b border-zinc-800 bg-zinc-900/80 flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center font-bold">{activeChat.name.charAt(0)}</div><h3 className="font-bold text-white">{activeChat.name}</h3></div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">{chatMessages.map((msg, idx) => { const isMe = msg.sender === user.uid; return <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[70%] p-3 rounded-xl text-sm ${isMe ? 'text-white rounded-tr-none' : 'bg-zinc-800 text-zinc-200 rounded-tl-none'}`} style={{ backgroundColor: isMe ? userProfile.primaryColor : undefined }}>{msg.text}</div></div>; })}</div>
                    <div className="p-4 border-t border-zinc-800 bg-zinc-900/50"><div className="flex gap-2"><input type="text" className="flex-1 bg-black border border-zinc-700 rounded-full px-4 py-2 text-white focus:border-current focus:outline-none text-sm" style={{ borderColor: 'transparent' }} placeholder={t('typeMessage')} value={messageInput} onChange={(e) => setMessageInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendMessage()} /><button onClick={sendMessage} className="p-2 rounded-full text-white hover:opacity-80 transition-opacity" style={{ backgroundColor: userProfile.primaryColor }}><Send size={18} /></button></div></div>
                 </>
              ) : <div className="flex-1 flex flex-col items-center justify-center text-zinc-500"><MessageCircle size={48} className="mb-4 opacity-20" /><p>Select a friend to start chatting</p></div>}
           </div>
        </div>
     </div>
  );

  return (
    <div className="min-h-screen bg-[#141414] text-zinc-200 font-sans selection:bg-red-600/30">
      {/* Settings Modal, Mobile Header, Sidebar remain largely the same... */}
      <Modal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)}>
        <div className="p-8 bg-[#141414] text-white">
          <div className="flex items-center justify-between mb-8"><h2 className="text-2xl font-bold flex items-center gap-2"><Settings style={{ color: userProfile.primaryColor }} /> {t('settings')}</h2></div>
          <div className="grid md:grid-cols-3 gap-8">
             <div className="md:col-span-1 space-y-6">
                <div className="flex flex-col items-center p-6 bg-zinc-900/50 rounded-xl border border-zinc-800"><div className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold mb-3 shadow-lg text-white" style={{ backgroundColor: userProfile.primaryColor }}>{userProfile.displayName.charAt(0)}</div><h3 className="font-bold text-lg">{userProfile.displayName}</h3></div>
                <div className="space-y-1"><button className="w-full text-left px-4 py-3 rounded-lg bg-zinc-800 text-white font-medium flex items-center justify-between"><span>{t('general')}</span> <ChevronRight size={16} /></button></div>
             </div>
             <div className="md:col-span-2 space-y-8">
                <section>
                   <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4 border-b border-zinc-800 pb-2">{t('profile')}</h3>
                   <div className="space-y-4">
                      <div><label className="block text-sm text-zinc-400 mb-1">{t('displayName')}</label><input type="text" className="w-full bg-black border border-zinc-700 rounded-lg p-3 text-white focus:outline-none focus:border-current" style={{ borderColor: 'transparent' }} value={userProfile.displayName} onChange={(e) => setUserProfile({...userProfile, displayName: e.target.value})} /></div>
                      <div><label className="block text-sm text-zinc-400 mb-2 flex items-center gap-2"><Palette size={16} /> {t('themeColor')}</label><div className="flex gap-3">{['#dc2626', '#2563eb', '#16a34a', '#9333ea', '#ea580c', '#e11d48'].map(color => <button key={color} onClick={() => setUserProfile({...userProfile, primaryColor: color})} className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${userProfile.primaryColor === color ? 'border-white scale-110' : 'border-transparent'}`} style={{ backgroundColor: color }} />)}<input type="color" value={userProfile.primaryColor} onChange={(e) => setUserProfile({...userProfile, primaryColor: e.target.value})} className="w-8 h-8 bg-transparent border-0 p-0 cursor-pointer" /></div></div>
                      <div><label className="block text-sm text-zinc-400 mb-2 flex items-center gap-2"><Globe size={16} /> {t('language')}</label><div className="flex gap-2"><button onClick={() => setUserProfile({...userProfile, language: 'en'})} className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${userProfile.language === 'en' ? 'text-white' : 'text-zinc-500 bg-zinc-900'}`} style={{ backgroundColor: userProfile.language === 'en' ? userProfile.primaryColor : undefined }}>English</button><button onClick={() => setUserProfile({...userProfile, language: 'fr'})} className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${userProfile.language === 'fr' ? 'text-white' : 'text-zinc-500 bg-zinc-900'}`} style={{ backgroundColor: userProfile.language === 'fr' ? userProfile.primaryColor : undefined }}>Français</button></div></div>
                   </div>
                </section>
                <section className="pt-4 border-t border-zinc-800">
                   <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4 border-b border-zinc-800 pb-2 flex items-center gap-2"><FileText size={14} /> {t('importData')}</h3>
                   {importStatus === 'idle' && <div className="border-2 border-dashed border-zinc-700 rounded-xl p-8 text-center hover:border-current transition-colors cursor-pointer relative bg-zinc-900/20" style={{ color: userProfile.primaryColor }}><input type="file" accept=".csv" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" /><Upload size={32} className="mx-auto mb-2" /><p className="font-bold text-white">Upload CSV</p></div>}
                   {importStatus === 'processing' && <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800"><div className="flex justify-between text-sm mb-1 text-zinc-400"><span>{t('processing')}</span><span>{importProgress} / {importTotal}</span></div><div className="h-2 bg-zinc-800 rounded-full overflow-hidden"><div className="h-full transition-all duration-300" style={{ width: `${(importProgress / importTotal) * 100}%`, backgroundColor: userProfile.primaryColor }}></div></div><div className="mt-2 h-20 overflow-y-auto text-xs font-mono text-zinc-500">{importLog.map((l, i) => <div key={i}>{l}</div>)}</div></div>}
                </section>
                <div className="flex items-center justify-between pt-6 border-t border-zinc-800"><Button variant="danger" className="text-sm px-4" onClick={handleSignOut} primaryColor={userProfile.primaryColor}><LogOut size={16} /> {t('signOut')}</Button><div className="flex gap-3"><Button variant="ghost" onClick={() => setIsSettingsOpen(false)} primaryColor={userProfile.primaryColor}>{t('cancel')}</Button><Button variant="primary" onClick={handleSaveSettings} primaryColor={userProfile.primaryColor}>{t('saveChanges')}</Button></div></div>
             </div>
          </div>
        </div>
      </Modal>

      {/* Mobile Header */}
      <div className="md:hidden p-4 flex items-center justify-between bg-black/80 backdrop-blur sticky top-0 z-40 shadow-lg border-b border-zinc-800">
        <div className="font-black text-2xl tracking-tighter uppercase" style={{ color: userProfile.primaryColor }}>CineGraph</div>
        <Menu className="text-white" />
      </div>

      <div className="flex max-w-[1800px] mx-auto">
        {!isSettingsOpen && (
          <aside className="hidden md:flex flex-col w-72 p-6 h-screen sticky top-0 bg-black border-r border-zinc-900 z-50 animate-in slide-in-from-left duration-300">
            <div className="font-black text-4xl tracking-tighter uppercase mb-12 px-2 flex items-center gap-2" style={{ color: userProfile.primaryColor }}><div className="w-8 h-8 rounded-sm" style={{ backgroundColor: userProfile.primaryColor }}></div> CG</div>
            <nav className="space-y-2 flex-1">
              {[{ id: "home", label: t('home'), icon: TrendingUp }, { id: "community", label: t('community'), icon: Users }, { id: "diary", label: t('diary'), icon: Calendar }, { id: "reviews", label: t('reviews'), icon: MessageSquare }, { id: "watchlist", label: t('watchlist'), icon: Plus }, { id: "stats", label: t('analytics'), icon: BarChart2 }].map((item) => (
                <button key={item.id} onClick={() => handleTabChange(item.id)} className={`w-full flex items-center gap-4 px-4 py-4 rounded-lg transition-all duration-200 group ${activeTab === item.id ? "text-white font-bold bg-zinc-900 shadow-inner" : "text-zinc-400 hover:text-white hover:bg-zinc-900/50"}`}><item.icon size={22} className="transition-colors" style={{ color: activeTab === item.id ? userProfile.primaryColor : undefined }} /><span>{item.label}</span></button>
              ))}
            </nav>
            <div className="mt-auto pt-6 border-t border-zinc-900 space-y-2"><button onClick={() => setIsSettingsOpen(true)} className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-900 rounded-lg text-zinc-400 hover:text-white transition-colors w-full text-sm font-medium"><Settings size={18} /> {t('settings')}</button><div className="flex items-center gap-3 px-4 py-4 w-full bg-zinc-900/30 rounded-lg border border-zinc-900"><div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg" style={{ backgroundColor: userProfile.primaryColor }}>{userProfile.displayName.charAt(0)}</div><div className="text-left min-w-0"><p className="text-sm font-bold text-white truncate">{userProfile.displayName}</p><p className="text-xs font-medium" style={{ color: userProfile.primaryColor }}>{t('proPlan')}</p></div></div></div>
          </aside>
        )}

        <main className="flex-1 min-w-0 relative bg-[#141414]">
          <header className="sticky top-0 z-30 bg-[#141414]/80 backdrop-blur-md px-8 py-4 flex items-center justify-between gap-8 border-b border-zinc-800/50">
             <div className="relative flex-1 max-w-md group flex items-center gap-2">
               <div className="relative">
                  <select value={searchFilter} onChange={(e) => setSearchFilter(e.target.value)} className="bg-zinc-900/50 border border-zinc-800 text-zinc-300 text-xs py-2.5 pl-3 pr-8 rounded-full focus:outline-none appearance-none cursor-pointer hover:bg-zinc-800 transition-colors">
                    <option value="multi">All</option>
                    <option value="movie">Movies</option>
                    <option value="person">People</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
               </div>
               <div className="relative flex-1">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 transition-colors" size={18} />
                 <input type="text" placeholder={t('searchPlaceholder')} className="w-full bg-zinc-900/50 border border-zinc-800 text-white pl-10 pr-4 py-2.5 rounded-full focus:outline-none transition-all placeholder:text-zinc-600 text-sm" style={{ '--tw-ring-color': userProfile.primaryColor }} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={handleFullSearch} />
               </div>
             </div>
             <div className="flex items-center gap-6 text-sm font-medium">
                <button onClick={() => handleTabChange('home', 'movie')} className={`hover:text-white cursor-pointer transition-colors ${contentType === 'movie' ? 'text-white font-bold' : 'text-zinc-400'}`}>{t('movies')}</button>
                <button onClick={() => handleTabChange('home', 'tv')} className={`hover:text-white cursor-pointer transition-colors ${contentType === 'tv' ? 'text-white font-bold' : 'text-zinc-400'}`}>{t('series')}</button>
                <div className="w-px h-4 bg-zinc-800"></div>
                <div className="text-zinc-400 hover:text-white cursor-pointer" onClick={() => setActiveTab('community')}><Users size={20} /></div>
             </div>
          </header>

          <div className="px-8 pb-20 animate-in fade-in duration-500 h-[calc(100vh-80px)] overflow-y-auto custom-scrollbar">
            {activeTab === "home" && renderHome()}
            {activeTab === "diary" && renderDiary()}
            {activeTab === "community" && renderCommunity()}
            {activeTab === "stats" && <div className="text-center py-20 text-zinc-500">Stats View</div>}
            {activeTab === "watchlist" && <div className="text-center py-20 text-zinc-500">Watchlist View</div>}
            {activeTab === "reviews" && <div className="text-center py-20 text-zinc-500">Community Feed</div>}
          </div>
        </main>
      </div>

      {selectedMovie && <MovieDetails 
          movie={selectedMovie} 
          onClose={() => setSelectedMovie(null)} 
          tmdbKey={tmdbKey}
          userProfile={userProfile}
          t={t}
          updateInteraction={updateInteraction}
          userData={userData}
          handlePersonClick={handlePersonClick}
          contentType={contentType}
          sendFriendRequest={sendFriendRequest}
          user={user}
      />}
    </div>
  );
}