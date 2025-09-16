import React, { useEffect, useState } from "react";
import { useHistory, Link } from "react-router-dom";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

export default function Signup() {
  const history = useHistory();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [touched, setTouched] = useState({ name: false, email: false, pw: false, pw2: false });
  const [submitted, setSubmitted] = useState(false);

  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(false);

  // Hide page scrollbars while the signup is mounted
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("hide-scrollbar");
    document.body.classList.add("hide-scrollbar");
    root.style.overflowX = "hidden";
    document.body.style.overflowX = "hidden";
    return () => {
      root.classList.remove("hide-scrollbar");
      document.body.classList.remove("hide-scrollbar");
      root.style.overflowX = "";
      document.body.style.overflowX = "";
    };
  }, []);

  useEffect(() => {
    const e = {};
    if (!name.trim()) e.name = "Name is required";
    else if (name.trim().length < 2) e.name = "Enter your full name";

    if (!email) e.email = "Email is required";
    else if (!EMAIL_RE.test(email)) e.email = "Enter a valid email (e.g., name@example.com)";

    if (!pw) e.pw = "Password is required";
    else if (pw.length < 8) e.pw = "Password must be at least 8 characters";

    if (!pw2) e.pw2 = "Confirm your password";
    else if (pw2 !== pw) e.pw2 = "Passwords do not match";

    setErrors(e);
    setIsValid(Object.keys(e).length === 0);
  }, [name, email, pw, pw2]);

  const showNameErr  = (touched.name  || submitted) && errors.name;
  const showEmailErr = (touched.email || submitted) && errors.email;
  const showPwErr    = (touched.pw    || submitted) && errors.pw;
  const showPw2Err   = (touched.pw2   || submitted) && errors.pw2;

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    setTouched({ name: true, email: true, pw: true, pw2: true });
    if (!isValid) return;

    // (Optional) save a stub user or token here
    // localStorage.setItem("user_email", email);

    // Go to login so they can sign in
    history.push("/login");
  }

  return (
    <div
      className="auth-page container d-flex align-items-center"
      style={{ minHeight: "calc(100vh - var(--nav-h) - 2 * var(--container-py))" }}
    >
      <div className="row justify-content-center w-100">
        <div className="col-12 col-sm-10 col-md-7 col-lg-5">
          <div className="card card-dark shadow-lg auth-card border-0">
            <div className="card-body p-4 p-md-5">
              <div className="text-center mb-3">
                <div className="auth-icon mx-auto mb-2" aria-hidden="true">🎬</div>
                <h3 className="auth-title mb-1">Create your account</h3>
                <p className="text-muted mb-0">Join FilmBox</p>
              </div>

              <form noValidate onSubmit={handleSubmit}>
                {/* Name */}
                <label htmlFor="name" className="form-label">Full name</label>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  className={"form-control form-control-dark" + (showNameErr ? " is-invalid" : "")}
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => setTouched(t => ({ ...t, name: true }))}
                  required
                />
                {showNameErr && <div className="invalid-feedback d-block">{errors.name}</div>}

                {/* Email */}
                <label htmlFor="email" className="form-label mt-3">Email address</label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className={"form-control form-control-dark" + (showEmailErr ? " is-invalid" : "")}
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setTouched(t => ({ ...t, email: true }))}
                  required
                />
                {showEmailErr && <div className="invalid-feedback d-block">{errors.email}</div>}

                {/* Password */}
                <label htmlFor="password" className="form-label mt-3">Password</label>
                <div className="input-group">
                  <input
                    id="password"
                    type={showPw ? "text" : "password"}
                    autoComplete="new-password"
                    className={"form-control form-control-dark" + (showPwErr ? " is-invalid" : "")}
                    placeholder="At least 8 characters"
                    value={pw}
                    onChange={(e) => setPw(e.target.value)}
                    onBlur={() => setTouched(t => ({ ...t, pw: true }))}
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    className="btn btn-outline-light-subtle"
                    onClick={() => setShowPw(s => !s)}
                    aria-label={showPw ? "Hide password" : "Show password"}
                  >
                    {showPw ? "Hide" : "Show"}
                  </button>
                </div>
                {showPwErr && <div className="invalid-feedback d-block">{errors.pw}</div>}

                {/* Confirm password */}
                <label htmlFor="password2" className="form-label mt-3">Confirm password</label>
                <input
                  id="password2"
                  type={showPw ? "text" : "password"}
                  autoComplete="new-password"
                  className={"form-control form-control-dark" + (showPw2Err ? " is-invalid" : "")}
                  placeholder="Re-enter password"
                  value={pw2}
                  onChange={(e) => setPw2(e.target.value)}
                  onBlur={() => setTouched(t => ({ ...t, pw2: true }))}
                  minLength={8}
                  required
                />
                {showPw2Err && <div className="invalid-feedback d-block">{errors.pw2}</div>}

                <button type="submit" className="btn btn-primary w-100 mt-4" disabled={!isValid}>
                  Create account
                </button>

                <div className="text-center mt-3">
                  <span className="text-muted small">Already have an account? </span>
                  <Link to="/login">Sign in</Link>
                </div>
              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
