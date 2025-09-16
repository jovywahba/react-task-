import { useEffect, useMemo, useState } from 'react';
import { useParams, useLocation, useHistory, Link } from 'react-router-dom';
import axios from 'axios';
import ShowCard from '../components/ShowCard';

const API_KEY = '29cf44b93ca83bf48d9356395476f7ad';

function calcAge(birthday, deathday) {
  if (!birthday) return null;
  const b = new Date(birthday);
  const end = deathday ? new Date(deathday) : new Date();
  if (isNaN(b.getTime()) || isNaN(end.getTime())) return null;
  let years = end.getFullYear() - b.getFullYear();
  const m = end.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && end.getDate() < b.getDate())) years--;
  return years >= 0 ? years : null;
}

function extractAwardsMentions(bio = '') {
  const text = bio.toLowerCase();
  const CATALOG = [
    { key: 'academy award', label: 'Academy Awards (Oscars)' },
    { key: 'oscar', label: 'Academy Awards (Oscars)' },
    { key: 'golden globe', label: 'Golden Globes' },
    { key: 'bafta', label: 'BAFTA Awards' },
    { key: 'emmy', label: 'Emmy Awards' },
    { key: 'sag award', label: 'SAG Awards' },
    { key: 'screen actors guild', label: 'SAG Awards' },
    { key: 'cannes', label: 'Cannes Film Festival' },
    { key: "palme d'or", label: 'Cannes Film Festival' },
    { key: 'venice film festival', label: 'Venice Film Festival' },
    { key: 'berlin international film festival', label: 'Berlin International Film Festival' },
    { key: 'berlinale', label: 'Berlin International Film Festival' },
    { key: 'cesar', label: 'César Awards' },
    { key: 'goya', label: 'Goya Awards' }
  ];
  const set = new Set();
  CATALOG.forEach(({ key, label }) => { if (text.includes(key)) set.add(label); });
  return Array.from(set);
}

export default function Person() {
  const { id } = useParams();
  const location = useLocation();
  const history  = useHistory();

  const urlPage = useMemo(() => {
    const p = parseInt(new URLSearchParams(location.search).get('page') || '1', 10);
    return Number.isFinite(p) && p > 0 ? p : 1;
  }, [location.search]);

  const [page, setPage] = useState(urlPage);
  const [totalPages, setTotalPages] = useState(1);
  const [movies, setMovies] = useState([]);
  const [genreMap, setGenreMap] = useState({});
  const [person, setPerson] = useState(null);
  const [imdbId, setImdbId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [bioExpanded, setBioExpanded] = useState(false);

  useEffect(() => { setPage(urlPage); }, [urlPage]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const detailsUrl  = `https://api.themoviedb.org/3/person/${id}?api_key=${API_KEY}&language=en-US`;
        const externalUrl = `https://api.themoviedb.org/3/person/${id}/external_ids?api_key=${API_KEY}`;
        const genresUrl   = `https://api.themoviedb.org/3/genre/movie/list?api_key=${API_KEY}&language=en-US`;
        const moviesUrl   = `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}&language=en-US&with_cast=${id}&sort_by=popularity.desc&page=${page}`;

        const [personRes, externalRes, genresRes, moviesRes] = await Promise.all([
          axios.get(detailsUrl),
          axios.get(externalUrl),
          axios.get(genresUrl),
          axios.get(moviesUrl),
        ]);

        if (!alive) return;

        setPerson(personRes.data || null);
        setImdbId(externalRes.data?.imdb_id || null);

        const genresArr = genresRes.data?.genres || [];
        setGenreMap(genresArr.reduce((acc, g) => (acc[g.id] = g.name, acc), {}));

        const payload = moviesRes.data || {};
        setMovies(payload.results || []);
        setTotalPages(payload.total_pages || 1);
        setErr('');
      } catch {
        if (alive) setErr('Failed to load filmography.');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [id, page]);

  const gotoPage = (p) => {
    const clamped = Math.max(1, Math.min(p, totalPages));
    if (clamped !== page) {
      history.push({ pathname: `/person/${id}`, search: `?page=${clamped}` });
      setPage(clamped);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border" role="status" aria-label="loading" />
      </div>
    );
  }
  if (err) return <div className="alert alert-danger mt-3">{err}</div>;
  if (!person) return null;

  const avatar = person?.profile_path
    ? `https://image.tmdb.org/t/p/w500/${person.profile_path}`
    : 'https://via.placeholder.com/500x750?text=No+Photo';

  const age = calcAge(person?.birthday, person?.deathday);
  const lifeSpan = person?.birthday
    ? `${person.birthday}${person.deathday ? ` — ${person.deathday}` : ''}`
    : '';

  const bio = person?.biography?.trim() || 'No biography available.';
  const shortBio = bio.length > 900 && !bioExpanded ? bio.slice(0, 900) + '…' : bio;
  const awards = extractAwardsMentions(bio);

  return (
    <>
      {/* TRENDY HERO */}
      <div className="person-hero trendy-hero">
        <div className="trendy-bg" aria-hidden="true"></div>

        <div className="container position-relative z-1 py-4 py-lg-5">
          <div className="row g-4 align-items-start">
            {/* Big portrait with neon ring */}
            <div className="col-12 col-lg-4">
              <div className="profile-card">
                <img
                  src={avatar}
                  alt={person?.name || 'Person'}
                  className="profile-lg neon-ring shadow-lg"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>

            {/* Glass bio panel (sits visually behind the image) */}
            <div className="col-12 col-lg-8">
              <div className="glass-panel p-3 p-md-4">
                <div className="d-flex flex-wrap gap-2 mb-2">
                  <Link to="/" className="btn btn-outline-light-subtle btn-sm">&larr; Back</Link>
                  {imdbId && (
                    <a
                      className="btn btn-outline-light-subtle btn-sm"
                      href={`https://www.imdb.com/name/${imdbId}/`}
                      target="_blank" rel="noreferrer"
                    >
                      IMDb Profile →
                    </a>
                  )}
                </div>

                <h1 className="mb-2 page-title">{person?.name || 'Person'}</h1>

                <div className="d-flex flex-wrap gap-2 mb-3">
                  {age != null && <span className="chip">{person?.deathday ? `Age at death: ${age}` : `Age: ${age}`}</span>}
                  {lifeSpan && <span className="chip">{lifeSpan}</span>}
                  {person?.place_of_birth && <span className="chip">{person.place_of_birth}</span>}
                  {person?.known_for_department && <span className="chip">{person.known_for_department}</span>}
                </div>

                <p className="mb-2 text-muted">{shortBio}</p>
                {bio.length > 900 && (
                  <button className="btn btn-sm btn-outline-light-subtle" onClick={() => setBioExpanded(s => !s)}>
                    {bioExpanded ? 'Show less' : 'Read more'}
                  </button>
                )}
              </div>

              {/* Awards card outside the bio */}
              <div className="glass-panel p-3 p-md-4 mt-3">
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                  <h3 className="h6 mb-0">Awards &amp; Honors</h3>
                  {imdbId && (
                    <a
                      className="btn btn-sm btn-primary-soft"
                      href={`https://www.imdb.com/name/${imdbId}/awards`}
                      target="_blank" rel="noreferrer"
                    >
                      View on IMDb
                    </a>
                  )}
                </div>

                {awards.length ? (
                  <div className="d-flex flex-wrap gap-2 mt-3">
                    {awards.map((label) => (
                      <span key={label} className="award-chip">🏆 {label}</span>
                    ))}
                  </div>
                ) : (
                  <div className="text-muted small mt-3">No awards were mentioned in the biography.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Movies grid */}
      <div className="container">
        <h3 className="h5 mb-3">Movies</h3>

        {movies.length === 0 ? (
          <div className="alert alert-info">No movies found.</div>
        ) : (
          <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 g-1 g-md-2">
            {movies.map(m => <ShowCard key={m.id} movie={m} genreMap={genreMap} />)}
          </div>
        )}

        <div className="d-flex justify-content-between align-items-center mt-4">
          <button className="btn btn-outline-primary" onClick={() => gotoPage(page - 1)} disabled={page === 1}>
            &larr; Previous
          </button>
          <span>Page {page} of {totalPages}</span>
          <button className="btn btn-outline-primary" onClick={() => gotoPage(page + 1)} disabled={page === totalPages}>
            Next &rarr;
          </button>
        </div>
      </div>
    </>
  );
}
