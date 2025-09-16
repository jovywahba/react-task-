import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container py-5 d-flex justify-content-center">
      <div className="text-center">
        <h1 className="display-4 fw-bold" style={{color:'#fff'}}>404</h1>
        <p className="lead text-muted mb-4">Oops, the page you’re looking for doesn’t exist.</p>
        <Link to="/" className="btn btn-primary">Go Home</Link>
      </div>
    </div>
  );
}
