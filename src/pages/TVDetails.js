import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

const API_KEY = "29cf44b93ca83bf48d9356395476f7ad";

export default function TVDetails() {
  const { id } = useParams();
  const [show, setShow] = useState(null);
  const [cast, setCast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const detailsUrl = `https://api.themoviedb.org/3/tv/${id}?api_key=${API_KEY}&language=en-US`;
        const creditsUrl = `https://api.themoviedb.org/3/tv/${id}/credits?api_key=${API_KEY}&language=en-US`;
        const [dRes, cRes] = await Promise.all([axios.get(detailsUrl), axios.get(creditsUrl)]);
        if (!alive) return;
        setShow(dRes.data);
        setCast((cRes.data?.cast || []).slice(0, 12));
        setErr("");
      } catch {
        if (alive) setErr("Failed to load TV details.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [id]);

  if (loading) return <div className="d-flex justify-content-center py-5"><div className="spinner-border" /></div>;
  if (err) return <div className="alert alert-danger mt-3">{err}</div>;
  if (!show) return null;

  const bg = show.backdrop_path
    ? `https://image.tmdb.org/t/p/w1280/${show.backdrop_path}`
    : show.poster_path ? `https://image.tmdb.org/t/p/w780/${show.poster_path}` : "";

  const poster = show.poster_path
    ? `https://image.tmdb.org/t/p/w500/${show.poster_path}`
    : "https://via.placeholder.com/800x1200?text=No+Image";

  const title = show.name || show.original_name;
  const year = (show.first_air_date || "").slice(0,4);
  const runtime = (show.episode_run_time && show.episode_run_time[0]) || null;

  return (
    <div className="detail-hero full-bleed">
      {bg && <img className="detail-bg-img" src={bg} alt="" aria-hidden="true" />}
      <div className="detail-overlay" />

      <div className="container position-relative detail-content py-4 py-md-5">
        <div className="mb-3">
          <Link to="/" className="btn btn-outline-light btn-sm">&larr; Back</Link>
        </div>

        <div className="row gy-4 align-items-start">
          <div className="col-12 col-md-4 col-lg-3">
            <img src={poster} alt={title} className="poster-lg shadow-lg" loading="lazy" decoding="async" />
          </div>
          <div className="col-12 col-md-8 col-lg-9">
            <h1 className="mb-2 fw-bold text-white">{title}</h1>
            <div className="mb-3 d-flex flex-wrap align-items-center gap-2">
              <span className="badge-soft">⭐ {show.vote_average?.toFixed?.(1) ?? "N/A"}</span>
              {show.genres?.map(g => <span key={g.id} className="badge-soft">{g.name}</span>)}
              {year && <span className="badge-soft">First aired: {year}</span>}
              {runtime && <span className="badge-soft">{runtime} min</span>}
              <span className="badge-soft">{show.number_of_seasons} seasons</span>
              <span className="badge-soft">{show.number_of_episodes} episodes</span>
            </div>

            <p className="lead text-muted mb-4">{show.overview || "No overview available."}</p>

            {cast.length > 0 && (
              <>
                <h3 className="h5 text-white mb-3">Top Cast</h3>
                <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-6 g-3">
                  {cast.map(p => {
                    const img = p.profile_path
                      ? `https://image.tmdb.org/t/p/w185/${p.profile_path}`
                      : "https://via.placeholder.com/185x278?text=No+Photo";
                    return (
                      <div key={p.credit_id || `${p.id}-${p.order}`} className="col">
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
