import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

const FAV_KEY = "favorite_ids";

function readFavIds() {
  try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; }
  catch { return []; }
}
function writeFavIds(ids) {
  localStorage.setItem(FAV_KEY, JSON.stringify(ids));
  window.dispatchEvent(new Event("favoritesUpdated"));
}

export default function ShowCard({ movie, genreMap = {} }) {
  const posterPath = movie?.poster_path;
  const posterSrc = posterPath
    ? `https://image.tmdb.org/t/p/w500/${posterPath}`
    : "https://via.placeholder.com/400x600?text=No+Image";

  const title  = movie ? (movie.title || movie.original_title) : "";
  const rating = movie?.vote_average != null ? movie.vote_average.toFixed(1) : "N/A";

  // Year from release_date (YYYY-MM-DD)
  const releaseYear = (movie?.release_date || "").slice(0, 4) || null;

  const genres = Array.isArray(movie?.genres)
    ? movie.genres.map(g => g.name)
    : Array.isArray(movie?.genre_ids)
      ? movie.genre_ids.map(id => genreMap[id]).filter(Boolean)
      : [];

  const [isFav, setIsFav] = useState(() => readFavIds().includes(movie?.id));
  useEffect(() => { setIsFav(readFavIds().includes(movie?.id)); }, [movie?.id]);

  function toggleFavorite(e) {
    e.preventDefault();
    e.stopPropagation();
    const ids = readFavIds();
    const idx = ids.indexOf(movie.id);
    if (idx === -1) ids.push(movie.id);
    else ids.splice(idx, 1);
    writeFavIds(ids);
    setIsFav(idx === -1);
  }

  return (
    <div className="col d-flex">
      <div className="card mb-4 shadow-sm card-hover card-dark w-100 h-100">
        <div className="poster-frame position-relative">
          <img
            src={posterSrc}
            alt={title || "Movie poster"}
            className="poster-img"
            loading="lazy"
            decoding="async"
          />
          <button
            type="button"
            className={`fav-toggle ${isFav ? "active" : ""}`}
            aria-pressed={isFav}
            aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
            onClick={toggleFavorite}
            title={isFav ? "Remove from favorites" : "Add to favorites"}
          >
            {isFav ? "♥" : "♡"}
          </button>
        </div>

        <div className="card-body d-flex flex-column">
          <h6 className="card-title fw-bold text-truncate" title={title}>
            {title}
          </h6>

          <div className="small text-muted mb-2 d-flex align-items-center gap-2 flex-wrap">
            <span aria-label={`Rating ${rating}`}>⭐ {rating}</span>
            {releaseYear && <span className="badge-soft">{releaseYear}</span>}
            <span className="badge-soft">Movie</span>
            {genres.map(name => (
              <span key={name} className="badge-soft">{name}</span>
            ))}
          </div>

          <Link to={`/movie/${movie.id}`} className="btn btn-primary btn-sm mt-auto">
            Details
          </Link>
        </div>
      </div>
    </div>
  );
}
