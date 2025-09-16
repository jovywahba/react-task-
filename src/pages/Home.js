import { useEffect, useMemo, useState } from "react";
import { useLocation, useHistory } from "react-router-dom";
import axios from "axios";
import ShowCard from "../components/ShowCard";

const API_KEY = "29cf44b93ca83bf48d9356395476f7ad";

export default function Home() {
  const location = useLocation();
  const history = useHistory();

  // Read URL params
  const { q, urlPage, type, genreId } = useMemo(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get("q") || "";

    // page
    const p = parseInt(params.get("page") || "1", 10);
    const urlPage = Number.isFinite(p) && p > 0 ? p : 1;

    // type: 'popular' | 'top'
    const rawType = (params.get("t") || "popular").toLowerCase();
    const type = rawType === "top" ? "top" : "popular";

    // genre id (number) or null
    const g = params.get("g");
    const gid = g != null && g !== "" ? parseInt(g, 10) : null;
    const genreId = Number.isFinite(gid) ? gid : null;

    return { q, urlPage, type, genreId };
  }, [location.search]);

  // State
  const [page, setPage] = useState(urlPage);
  const [totalPages, setTotalPages] = useState(1);
  const [movies, setMovies] = useState([]);
  const [genreMap, setGenreMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // Sync page when URL changes
  useEffect(() => {
    setPage(urlPage);
  }, [urlPage]);

  // Build data URL based on search / filters
  function buildDataUrl() {
    if (q.trim()) {
      // Search overrides filters
      return `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(
        q
      )}&page=${page}`;
    }

    // Filters mode
    if (genreId) {
      const sortBy = type === "top" ? "vote_average.desc" : "popularity.desc";
      // Use discover when a genre is selected
      // (vote_count.gte filters out obscure, low-vote items for "top rated")
      const extra = type === "top" ? "&vote_count.gte=200" : "";
      return `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}&language=en-US&page=${page}&with_genres=${genreId}&sort_by=${sortBy}${extra}`;
    }

    // No genre selected: use built-in endpoints
    if (type === "top") {
      return `https://api.themoviedb.org/3/movie/top_rated?api_key=${API_KEY}&page=${page}`;
    }
    return `https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}&page=${page}`;
  }

  // Fetch genres + movies
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);

        const genresUrl = `https://api.themoviedb.org/3/genre/movie/list?api_key=${API_KEY}&language=en-US`;
        const dataUrl = buildDataUrl();

        const [genresRes, dataRes] = await Promise.all([
          axios.get(genresUrl),
          axios.get(dataUrl),
        ]);

        if (!alive) return;

        const genresArr = (genresRes.data && genresRes.data.genres) || [];
        const map = genresArr.reduce((acc, g) => {
          acc[g.id] = g.name;
          return acc;
        }, {});
        setGenreMap(map);

        const payload = dataRes.data || {};
        setMovies(payload.results || []);
        setTotalPages(payload.total_pages || 1);
        setErr("");
      } catch (e) {
        if (alive) setErr("Failed to load movies. Please try again.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, page, type, genreId]); // depend on parsed URL pieces

  // Helper to push a new query string (clears q when using filters)
  const pushState = (next) => {
    const params = new URLSearchParams(location.search);

    if (next.q !== undefined) {
      if (next.q) params.set("q", next.q);
      else params.delete("q");
    }
    if (next.page !== undefined) params.set("page", String(next.page));
    if (next.type !== undefined) params.set("t", next.type);
    if (next.genreId !== undefined) {
      if (next.genreId) params.set("g", String(next.genreId));
      else params.delete("g");
    }

    history.push({ pathname: "/", search: `?${params.toString()}` });
  };

  // Pagination (keeps filters; clears nothing)
  const gotoPage = (p) => {
    const clamped = Math.max(1, Math.min(p, totalPages));
    // when searching, keep q; when filtering, keep t/g
    pushState({ page: clamped });
    setPage(clamped);
  };
  const handleNext = () => gotoPage(page + 1);
  const handlePrev = () => gotoPage(page - 1);

  // Filter handlers (clear search q and reset to page 1)
  const setType = (newType) => {
    if (newType !== "popular" && newType !== "top") return;
    pushState({ q: "", type: newType, page: 1 });
  };
  const setGenre = (newGenreId) => {
    pushState({ q: "", genreId: newGenreId || null, page: 1 });
  };
  const clearFilters = () =>
    pushState({ q: "", type: "popular", genreId: null, page: 1 });

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border" role="status" aria-label="loading" />
      </div>
    );
  }

  if (err) return <div className="alert alert-danger mt-3">{err}</div>;

  // Heading text
  const selectedGenreName = genreId ? genreMap[genreId] : "";
  const heading = q.trim() ? (
    <>
      Results for <strong>"{q}"</strong> (Page {page})
    </>
  ) : (
    <>
      {type === "top" ? "Top Rated" : "Popular"} Movies
      {selectedGenreName ? (
        <>
          {" "}
          • <strong>{selectedGenreName}</strong>
        </>
      ) : null}{" "}
      (Page {page})
    </>
  );

  return (
    <>
      <h2 className="mb-3">{heading}</h2>

      {/* Filter bar */}
      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        <div className="btn-group" role="group" aria-label="Sort">
          <button
            type="button"
            className={`btn btn-sm ${
              type === "popular" ? "btn-primary" : "btn-outline-primary"
            }`}
            onClick={() => setType("popular")}
            disabled={q.trim().length > 0}
            title={
              q
                ? "Clear search to use Popular/Top Rated filters"
                : "Show popular movies"
            }
          >
            Popular
          </button>
          <button
            type="button"
            className={`btn btn-sm ${
              type === "top" ? "btn-primary" : "btn-outline-primary"
            }`}
            onClick={() => setType("top")}
            disabled={q.trim().length > 0}
            title={
              q
                ? "Clear search to use Popular/Top Rated filters"
                : "Show top rated movies"
            }
          >
            Top Rated
          </button>
        </div>

        <select
          className="form-select form-select-sm w-auto filter-select"
          value={genreId || ""}
          onChange={(e) =>
            setGenre(e.target.value ? Number(e.target.value) : null)
          }
          disabled={q.trim().length > 0}
          title={q ? "Clear search to filter by genre" : "Filter by genre"}
        >
          <option value="">All Genres</option>
          {Object.entries(genreMap).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>

        {(genreId || type === "top") && !q && (
          <button
            type="button"
            className="btn btn-sm btn-outline-light-subtle"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        )}

        {q && (
          <span className="text-muted small ms-1">
            Filters disabled while searching.{" "}
            <button className="btn btn-link btn-sm p-0" onClick={clearFilters}>
              Clear search
            </button>
          </span>
        )}
      </div>

      {/* Grid */}
      {movies.length === 0 ? (
        <div className="alert alert-warning">No results found.</div>
      ) : (
        // 2 / 3 / 4 / 5 per row
        <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 g-1 g-md-2">
          {movies.map((m) => (
            <ShowCard key={m.id} movie={m} genreMap={genreMap} />
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="d-flex justify-content-between align-items-center mt-4">
        <button
          className="btn btn-outline-primary"
          onClick={handlePrev}
          disabled={page === 1}
        >
          &larr; Previous
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button
          className="btn btn-outline-primary"
          onClick={handleNext}
          disabled={page === totalPages}
        >
          Next &rarr;
        </button>
      </div>
    </>
  );
}
