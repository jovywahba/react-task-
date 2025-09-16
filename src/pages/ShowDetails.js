import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

// Redux

const API_KEY = "29cf44b93ca83bf48d9356395476f7ad";
const FAV_KEY = "favorite_ids";
function readFavIds() {
  try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; }
  catch { return []; }
}
function writeFavIds(ids) {
  localStorage.setItem(FAV_KEY, JSON.stringify(ids));
  window.dispatchEvent(new Event("favoritesUpdated"));
}


export default function ShowDetails() {
  const { id } = useParams();
  const movieIdNum = Number(id);

  const [isFav, setIsFav] = useState(() => readFavIds().includes(movieIdNum));

  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const detailsUrl = `https://api.themoviedb.org/3/movie/${id}?api_key=${API_KEY}&language=en-US`;
        const creditsUrl = `https://api.themoviedb.org/3/movie/${id}/credits?api_key=${API_KEY}&language=en-US`;
        const [detailsRes, creditsRes] = await Promise.all([
          axios.get(detailsUrl),
          axios.get(creditsUrl),
        ]);
        if (!alive) return;
        setMovie(detailsRes.data);
        setCast((creditsRes.data?.cast || []).slice(0, 12));
        setErr("");
      } catch {
        if (alive) setErr("Failed to load details.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [id]);

  function onToggleFavorite() {
    const ids = readFavIds();
    const idx = ids.indexOf(movieIdNum);
    if (idx === -1) ids.push(movieIdNum); else ids.splice(idx, 1);
    writeFavIds(ids);
    setIsFav(idx === -1);
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border" role="status" aria-label="loading" />
      </div>
    );
  }
  if (err) return <div className="alert alert-danger mt-3">{err}</div>;
  if (!movie) return null;

  const bg = movie.backdrop_path
    ? `https://image.tmdb.org/t/p/w1280/${movie.backdrop_path}`
    : movie.poster_path
      ? `https://image.tmdb.org/t/p/w780/${movie.poster_path}`
      : "";

  const posterSrc = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500/${movie.poster_path}`
    : "https://via.placeholder.com/800x1200?text=No+Image";

  return (
    <div className="detail-hero full-bleed">
      {bg && <img className="detail-bg-img" src={bg} alt="" aria-hidden="true" />}
      <div className="detail-overlay" />

      <div className="container position-relative detail-content py-4 py-md-5">
        <div className="d-flex align-items-center gap-2 mb-3">
          <Link to="/" className="btn btn-outline-light btn-sm">&larr; Back</Link>

          <button
            type="button"
            className={`btn btn-sm ${isFav ? "btn-danger" : "btn-outline-light-subtle"}`}
            onClick={onToggleFavorite}
            aria-pressed={isFav}
            aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
          >
            {isFav ? "♥ Favorited" : "♡ Add to Favorites"}
          </button>
        </div>

        <div className="row gy-4 align-items-start">
          <div className="col-12 col-md-4 col-lg-3">
            <div className="position-relative">
              <img
                src={posterSrc}
                alt={movie.title || movie.original_title}
                className="poster-lg shadow-lg"
                loading="lazy"
                decoding="async"
              />
              {/* Heart over poster */}
              <button
                type="button"
                className={`fav-toggle ${isFav ? "active" : ""}`}
                aria-pressed={isFav}
                aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
                title={isFav ? "Remove from favorites" : "Add to favorites"}
                onClick={onToggleFavorite}
              >
                {isFav ? "♥" : "♡"}
              </button>
            </div>
          </div>

          <div className="col-12 col-md-8 col-lg-9">
            <h1 className="mb-2 fw-bold text-white">
              {movie.title || movie.original_title}
            </h1>

            <div className="mb-3 d-flex flex-wrap align-items-center gap-2">
              <span className="badge-soft">
                ⭐ {movie.vote_average != null ? movie.vote_average.toFixed(1) : "N/A"}
              </span>
              {Array.isArray(movie.genres) &&
                movie.genres.map((g) => (
                  <span key={g.id} className="badge-soft">{g.name}</span>
                ))}
              {movie.release_date && <span className="badge-soft">Release: {movie.release_date}</span>}
              {movie.runtime ? <span className="badge-soft">{movie.runtime} min</span> : null}
              {movie.original_language && (
                <span className="badge-soft">Lang: {movie.original_language.toUpperCase()}</span>
              )}
            </div>

            {movie.overview
              ? <p className="lead text-muted mb-4">{movie.overview}</p>
              : <p className="lead text-muted mb-4">No overview available.</p>}

            {cast.length > 0 && (
              <>
                <h3 className="h5 text-white mb-3">Top Cast</h3>
                <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-6 g-3">
                  {cast.map((p) => {
                    const img = p.profile_path
                      ? `https://image.tmdb.org/t/p/w185/${p.profile_path}`
                      : "https://via.placeholder.com/185x278?text=No+Photo";
                    const key = p.credit_id || `${p.id}-${p.cast_id || p.order}`;
                    return (
                      <div key={key} className="col">
                        <Link to={`/person/${p.id}`} className="text-decoration-none text-reset d-block h-100">
                          <div className="card card-dark h-100 cast-card-hover">
                            <div className="cast-photo">
                              <img src={img} alt={p.name} loading="lazy" decoding="async" />
                            </div>
                            <div className="card-body p-2">
                              <div className="fw-bold small text-truncate">{p.name}</div>
                              <div className="text-muted small text-truncate">{p.character}</div>
                            </div>
                          </div>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
