import React from "react";
import { BrowserRouter as Router, Switch, Route } from "react-router-dom";

import NavBar from "./components/NavBar";

import Home from "./pages/Home";
import ShowDetails from "./pages/ShowDetails";
import Person from "./pages/Person";
import PeopleSearch from "./pages/PeopleSearch";

import TVSearch from "./pages/TVSearch";
import TVDetails from "./pages/TVDetails";

import Favorite from "./pages/Favorite";

import Login from "./pages/login";     // match file casing
import Signup from "./pages/signup";   // match file casing
import NotFound from "./pages/NotFound";

function App() {
  return (
    <Router>
      <NavBar />
      <div className="container py-4">
        <Switch>
          {/* Home & movies */}
          <Route path="/" exact component={Home} />
          <Route path="/movie/:id" component={ShowDetails} />

          {/* TV */}
          <Route path="/tv" exact component={TVSearch} />
          <Route path="/tv/:id" component={TVDetails} />

          {/* People */}
          <Route path="/people" component={PeopleSearch} />
          <Route path="/person/:id" component={Person} />

          {/* Favorites */}
          <Route path="/favorite" component={Favorite} />

          {/* Auth */}
          <Route path="/login" component={Login} />
          <Route path="/signup" component={Signup} />

          {/* 404 */}
          <Route component={NotFound} />
        </Switch>
      </div>
    </Router>
  );
}

export default App;
