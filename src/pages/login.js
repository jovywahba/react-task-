import React, { useEffect, useState } from "react";
import { useHistory, Link } from "react-router-dom";   // <-- add Link

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

export default function Login() {
  const history = useHistory();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [submitted, setSubmitted] = useState(false);

  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    const e = {};
    if (!email) e.email = "Email is required";
    else if (!EMAIL_RE.test(email)) e.email = "Enter a valid email (e.g., name@example.com)";

    if (!password) e.password = "Password is required";
    else if (password.length < 8) e.password = "Password must be at least 8 characters";

    setErrors(e);
    setIsValid(!e.email && !e.password);
  }, [email, password]);

  const showEmailError = (touched.email || submitted) && errors.email;
  const showPasswordError = (touched.password || submitted) && errors.password;

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    setTouched({ email: true, password: true });
    if (!isValid) return;
    history.push("/"); // back to Home after login
  }

  return (
    <div className="auth-page container min-vh-100 d-flex align-items-center">
      <div className="row justify-content-center w-100">
        <div className="col-12 col-sm-10 col-md-7 col-lg-5">
          <div className="card card-dark shadow-lg auth-card border-0">
            <div className="card-body p-4 p-md-5">
              <div className="text-center mb-3">
                <div className="auth-icon mx-auto mb-2" aria-hidden="true">🎬</div>
                <h3 className="auth-title mb-1">Welcome back</h3>
                <p className="text-muted mb-0">Sign in to continue</p>
              </div>

              <form noValidate onSubmit={handleSubmit}>
                {/* Email */}
                <label htmlFor="email" className="form-label">Email address</label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className={"form-control form-control-dark" + (showEmailError ? " is-invalid" : "")}
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                  required
                />
                {showEmailError && <div className="invalid-feedback d-block">{errors.email}</div>}

                {/* Password */}
                <label htmlFor="password" className="form-label mt-3">Password</label>
                <div className="input-group">
                  <input
                    id="password"
                    type={showPw ? "text" : "password"}
                    autoComplete="current-password"
                    className={"form-control form-control-dark" + (showPasswordError ? " is-invalid" : "")}
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    className="btn btn-outline-light-subtle"
                    onClick={() => setShowPw((s) => !s)}
                    aria-label={showPw ? "Hide password" : "Show password"}
                  >
                    {showPw ? "Hide" : "Show"}
                  </button>
                </div>
                {showPasswordError && <div className="invalid-feedback d-block">{errors.password}</div>}

                <div className="d-flex justify-content-between align-items-center mt-3">
                  <div className="form-check">
                    <input className="form-check-input" type="checkbox" id="remember" />
                    <label className="form-check-label" htmlFor="remember">Remember me</label>
                  </div>
                </div>

                <button type="submit" className="btn btn-primary w-100 mt-4" disabled={!isValid}>
                  Sign in
                </button>

                {/* Sign up link */}
                <div className="text-center mt-3">
                  <span className="text-muted small">Don’t have an account? </span>
                  <Link to="/signup">Create one</Link>
                </div>
              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
