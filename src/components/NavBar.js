import { Link, NavLink, useHistory, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import axios from "axios";

const API_KEY = "29cf44b93ca83bf48d9356395476f7ad";

const FILTERS = [
  { value: "all",     label: "All titles" },
  { value: "person",  label: "Celebs" },
  { value: "tv",      label: "TV episodes" },
  { value: "company", label: "Companies" },
];

function NavBar() {
  const history = useHistory();
  const location = useLocation();

  const [term, setTerm] = useState("");
  const [filter, setFilter] = useState("all");

  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const debounceRef = useRef(null);
  const cancelRef   = useRef(null);
  const boxRef      = useRef(null);
  const inputRef    = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setTerm(params.get("q") || "");
    const t = params.get("type");
    if (t && FILTERS.some(f => f.value === t)) setFilter(t);
  }, [location.search]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (cancelRef.current) cancelRef.current.cancel?.("new-typing");

    const q = term.trim();
    if (!q) { setSuggestions([]); setOpen(false); setActiveIndex(-1); return; }

    debounceRef.current = setTimeout(async () => {
      const source = axios.CancelToken.source();
      cancelRef.current = source;
      try {
        let url = "";
        if (filter === "all") {
          url = `https://api.themoviedb.org/3/search/multi?api_key=${API_KEY}&query=${encodeURIComponent(q)}&page=1&include_adult=false`;
        } else if (filter === "person") {
          url = `https://api.themoviedb.org/3/search/person?api_key=${API_KEY}&query=${encodeURIComponent(q)}&page=1&include_adult=false`;
        } else if (filter === "tv") {
          url = `https://api.themoviedb.org/3/search/tv?api_key=${API_KEY}&query=${encodeURIComponent(q)}&page=1`;
        } else if (filter === "company") {
          url = `https://api.themoviedb.org/3/search/company?api_key=${API_KEY}&query=${encodeURIComponent(q)}&page=1`;
        }
        const { data } = await axios.get(url, { cancelToken: source.token });
        let items = (data.results || []);
        if (filter === "all") items = items.filter(r => r.media_type === "movie" || r.media_type === "tv");
        setSuggestions(items.slice(0, 8));
        setOpen(true);
        setActiveIndex(-1);
      } catch { /* ignore */ }
    }, 250);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      cancelRef.current?.cancel?.("unmount");
    };
  }, [term, filter]);

  useEffect(() => {
    function onDocClick(e) { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  function goToSuggestion(s) {
    if (!s) return;
    const media = s.media_type || (filter === "person" ? "person" : filter === "tv" ? "tv" : filter === "company" ? "company" : "movie");
    if (media === "movie") history.push(`/movie/${s.id}`);
    else if (media === "person") history.push(`/person/${s.id}`);
    else if (media === "tv") history.push(`/tv/${s.id}`);
    else if (media === "company") window.open(`https://www.themoviedb.org/company/${s.id}`, "_blank");
    setOpen(false); setActiveIndex(-1);
  }

  function submitSearch() {
    const q = term.trim(); if (!q) return;
    if (filter === "all")      history.push({ pathname: "/",       search: `?q=${encodeURIComponent(q)}&page=1` });
    else if (filter === "person") history.push({ pathname: "/people", search: `?q=${encodeURIComponent(q)}&page=1` });
    else if (filter === "tv")     history.push({ pathname: "/tv",     search: `?q=${encodeURIComponent(q)}&page=1` });
    else if (filter === "company") window.open(`https://www.themoviedb.org/search/company?query=${encodeURIComponent(q)}`, "_blank");
    setOpen(false); setActiveIndex(-1);
  }

  function onSubmit(e) {
    e.preventDefault();
    if (activeIndex >= 0 && suggestions[activeIndex]) goToSuggestion(suggestions[activeIndex]);
    else submitSearch();
  }

  function onKeyDown(e) {
    if (!open || !suggestions.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActiveIndex(i => (i + 1) % suggestions.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActiveIndex(i => (i - 1 + suggestions.length) % suggestions.length); }
    else if (e.key === "Enter") { if (activeIndex >= 0) { e.preventDefault(); goToSuggestion(suggestions[activeIndex]); } }
    else if (e.key === "Escape") { setOpen(false); setActiveIndex(-1); inputRef.current?.blur(); }
  }

  const getThumb = (s) => {
    const media = s.media_type || (filter === "person" ? "person" : filter === "tv" ? "tv" : filter === "company" ? "company" : "movie");
    if (media === "person")   return s.profile_path ? `https://image.tmdb.org/t/p/w92/${s.profile_path}` : "https://via.placeholder.com/92x138?text=No+Img";
    if (media === "company")  return s.logo_path ? `https://image.tmdb.org/t/p/w92/${s.logo_path}` : "https://via.placeholder.com/92x92?text=No+Logo";
    return s.poster_path ? `https://image.tmdb.org/t/p/w92/${s.poster_path}` : "https://via.placeholder.com/92x138?text=No+Img";
  };
  const getTitle = (s) => s.title || s.name || s.original_title || s.original_name || "Untitled";
  const getSub = (s) => {
    const media = s.media_type || (filter === "person" ? "person" : filter === "tv" ? "tv" : filter === "company" ? "company" : "movie");
    if (media === "movie") { const y = (s.release_date||"").slice(0,4)||"—"; const r = s.vote_average!=null ? s.vote_average.toFixed(1) : "N/A"; return `${y} • ⭐ ${r} • Movie`; }
    if (media === "tv")    { const y = (s.first_air_date||"").slice(0,4)||"—"; const r = s.vote_average!=null ? s.vote_average.toFixed(1) : "N/A"; return `${y} • ⭐ ${r} • TV`; }
    if (media === "person") return s.known_for_department || "Person";
    if (media === "company") return "Company";
    return "";
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary fixed-top shadow-sm">
      <div className="container-fluid px-3">
        <Link className="navbar-brand fw-bold text-white" to="/">FilmBox</Link>

        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav"
          aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          <div className="d-lg-flex align-items-lg-center w-100">
            {/* LEFT */}
            <ul className="navbar-nav ms-lg-3 me-lg-3 order-lg-1">
              <li className="nav-item"><NavLink exact to="/" className="nav-link" activeClassName="active">Home</NavLink></li>
              <li className="nav-item"><NavLink to="/favorite" className="nav-link" activeClassName="active">Favorite</NavLink></li>
            </ul>

            {/* CENTER */}
            <form className="search-wrap my-2 my-lg-0 mx-lg-auto order-lg-2 w-100 position-relative"
                  onSubmit={onSubmit} role="search" ref={boxRef}>
              <div className="input-group search-pill">
                <select className="form-select search-filter" value={filter} onChange={(e)=>setFilter(e.target.value)} aria-label="Search category">
                  {FILTERS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                </select>
                <input id="navbarSearch" ref={inputRef} className="form-control" type="search"
                       placeholder="Search…" aria-label="Search" autoComplete="off"
                       value={term} onChange={(e)=>setTerm(e.target.value)}
                       onKeyDown={onKeyDown} onFocus={()=>suggestions.length && setOpen(true)} />
                <button className="btn btn-dark" type="submit">Search</button>
              </div>

              {open && suggestions.length > 0 && (
                <div className="suggest-box" role="listbox" aria-labelledby="navbarSearch">
                  {suggestions.map((s, idx) => {
                    const active = idx === activeIndex;
                    return (
                      <div key={`${s.media_type || filter}-${s.id}`} role="option" aria-selected={active}
                           className={"suggest-item" + (active ? " active" : "")}
                           onMouseDown={(e)=>{ e.preventDefault(); goToSuggestion(s); }}>
                        <img className="suggest-thumb" src={getThumb(s)} alt="" />
                        <div className="suggest-meta">
                          <div className="suggest-title">{getTitle(s)}</div>
                          <div className="suggest-sub text-muted">{getSub(s)}</div>
                        </div>
                        <span className="suggest-tag">{(s.media_type || filter).toUpperCase()}</span>
                      </div>
                    );
                  })}
                  <div className="suggest-item view-all" onMouseDown={(e)=>{ e.preventDefault(); submitSearch(); }}>
                    View all “{term.trim()}” in {FILTERS.find(f => f.value === filter)?.label}
                  </div>
                </div>
              )}
            </form>

            {/* RIGHT */}
            <ul className="navbar-nav ms-lg-3 order-lg-3">
              <li className="nav-item"><NavLink to="/signup" className="nav-link" activeClassName="active">Sign up</NavLink></li>
              <li className="nav-item"><NavLink to="/login" className="nav-link" activeClassName="active">Login</NavLink></li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
}
export default NavBar;
