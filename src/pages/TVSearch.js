import { useEffect, useMemo, useState } from "react";
import { useLocation, useHistory } from "react-router-dom";
import axios from "axios";
import TvCard from "../components/TvCard";

const API_KEY = "29cf44b93ca83bf48d9356395476f7ad";

export default function TVSearch() {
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
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => { setPage(urlPage); }, [urlPage]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const url = `https://api.themoviedb.org/3/search/tv?api_key=${API_KEY}&query=${encodeURIComponent(q)}&page=${page}`;
        const { data } = await axios.get(url);
        if (!alive) return;
        setShows(data.results || []);
        setTotalPages(data.total_pages || 1);
        setErr("");
      } catch {
        if (alive) setErr("Failed to load TV shows.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [q, page]);

  const gotoPage = (p) => {
    const clamped = Math.max(1, Math.min(p, totalPages));
    if (clamped !== page) {
      history.push({ pathname: "/tv", search: `?q=${encodeURIComponent(q)}&page=${clamped}` });
      setPage(clamped);
    }
  };

  if (loading) return <div className="d-flex justify-content-center py-5"><div className="spinner-border" /></div>;
  if (err) return <div className="alert alert-danger mt-3">{err}</div>;

  return (
    <>
      <h2 className="mb-3">TV results for <strong>"{q}"</strong> (Page {page})</h2>

      {shows.length === 0 ? (
        <div className="alert alert-info">No results.</div>
      ) : (
        <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 g-1 g-md-2">
          {shows.map(s => (
            <div key={s.id} className="col d-flex">
              <TvCard show={s} />
            </div>
          ))}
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
