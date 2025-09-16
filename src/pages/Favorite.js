import { useEffect, useState } from "react";
import axios from "axios";
import ShowCard from "../components/ShowCard";

const API_KEY = "29cf44b93ca83bf48d9356395476f7ad";
const FAV_KEY = "favorite_ids";

function readFavIds() {
  try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; }
  catch { return []; }
}

export default function Favorite() {
  const [ids, setIds] = useState(readFavIds());
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  // refresh if user toggles favorites elsewhere
  useEffect(() => {
    function refresh() { setIds(readFavIds()); }
    window.addEventListener("favoritesUpdated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("favoritesUpdated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        if (ids.length === 0) { setMovies([]); return; }
        // fetch details for each id (keeps "API in every page")
        const reqs = ids.map(id =>
          axios.get(`https://api.themoviedb.org/3/movie/${id}?api_key=${API_KEY}&language=en-US`)
        );
        const res = await Promise.all(reqs);
        if (!alive) return;
        setMovies(res.map(r => r.data));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [ids]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border" role="status" aria-label="loading" />
      </div>
    );
  }

  return (
    <>
      <h2 className="mb-4">My Favorites</h2>

      {movies.length === 0 ? (
        <div className="alert alert-info">You haven’t added any favorites yet.</div>
      ) : (
        <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 g-1 g-md-2">
          {movies.map(m => <ShowCard key={m.id} movie={m} />)}
        </div>
      )}
    </>
  );
}
