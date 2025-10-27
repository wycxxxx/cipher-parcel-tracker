import { createRoot } from "react-dom/client";
import "./polyfills";  // Import polyfills first
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
