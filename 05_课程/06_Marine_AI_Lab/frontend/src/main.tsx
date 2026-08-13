import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./app/App";
import { ImmersionProvider } from "./app/ImmersionContext";
import { I18nProvider } from "./i18n/I18nProvider";
import "./styles/tokens.css";
import "./styles/layout.css";
import "./styles/components.css";
import "./styles/pages.css";
import "./styles/overrides.css";
import "./styles/abyss.css";
import "./styles/training-experience.css";
import "./styles/contribution.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <I18nProvider>
        <ImmersionProvider>
          <App />
        </ImmersionProvider>
      </I18nProvider>
    </BrowserRouter>
  </StrictMode>,
);
