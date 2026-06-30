  import { createRoot } from "react-dom/client";
  import App from "./app/App.tsx";
  import { AuthProvider } from "./contexts/AuthContext";
  import { BrowserRouter } from "react-router-dom";
  import "./styles/index.css";
  import { ErrorBoundary } from "./components/ErrorBoundary";
  
  createRoot(document.getElementById("root")!).render(
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );