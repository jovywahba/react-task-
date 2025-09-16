import { useEffect, useMemo, useState } from "react";
import { useLocation, useHistory, Link } from "react-router-dom";
import axios from "axios";

const API_KEY = "29cf44b93ca83bf48d9356395476f7ad";

export default function PeopleSearch() {
  const location = useLocation();
  const history  = useHistory();

  const { q, urlPage } = useMemo(() => {
    const p = new URLSearchParams(location.search);
    const q = p.get("q") || "";
    const n = parseInt(p.get("page") || "1", 10);
    return { q, urlPage: Number.isFinite(n) && n > 0 ? n : 1 };
  }, [location.search]);

  const [page, setPage] = useState(urlPage);
  const [totalPages, setTotalPages] = useState(1);
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => { setPage(urlPage); }, [urlPage]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const url = `https://api.themoviedb.org/3/search/person?api_key=${API_KEY}&query=${encodeURIComponent(q)}&page=${page}&include_adult=false`;
        const { data } = await axios.get(url);
        if (!alive) return;
        setPeople(data.results || []);
        setTotalPages(data.total_pages || 1);
        setErr("");
      } catch {
        if (alive) setErr("Failed to load people.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [q, page]);

  const gotoPage = (p) => {
    const clamped = Math.max(1, Math.min(p, totalPages));
    if (clamped !== page) {
      history.push({ pathname: "/people", search: `?q=${encodeURIComponent(q)}&page=${clamped}` });
      setPage(clamped);
    }
  };

  if (loading) return <div className="d-flex justify-content-center py-5"><div className="spinner-border" /></div>;
  if (err) return <div className="alert alert-danger mt-3">{err}</div>;

  return (
    <>
      <h2 className="mb-3">Celebs for <strong>"{q}"</strong> (Page {page})</h2>

      {people.length === 0 ? (
        <div className="alert alert-info">No results.</div>
      ) : (
        <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-6 g-2">
          {people.map(p => {
            const avatar = p.profile_path
              ? `https://image.tmdb.org/t/p/w185/${p.profile_path}`
              : "https://via.placeholder.com/185x278?text=No+Photo";
            return (
              <div key={p.id} className="col">
                <Link to={`/person/${p.id}`} className="text-decoration-none text-reset">
                  <div className="card card-dark h-100 cast-card-hover">
                    <img src={avatar} alt={p.name} style={{width:'100%', height:260, objectFit:'cover'}} />
                    <div className="card-body p-2">
                      <div className="fw-bold small text-truncate">{p.name}</div>
                      <div className="text-muted small text-truncate">{p.known_for_department || 'Person'}</div>
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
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
    </>
  );
}
