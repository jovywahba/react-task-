import ReactDOM from "react-dom";
import App from "./App";

// ✅ Bootstrap
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

// ✅ Your styles
import "./index.css";
import "./styles.css";
import "./App.css";

ReactDOM.render(<App />, document.getElementById("root"));
