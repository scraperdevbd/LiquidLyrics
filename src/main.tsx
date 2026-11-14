import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/manrope";
import "@fontsource-variable/outfit";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/sora";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource/dm-serif-display/400.css";
import "@fontsource/dm-serif-display/400-italic.css";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/space-mono/400.css";
import "@fontsource/space-mono/700.css";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/bebas-neue/400.css";
import "@fontsource-variable/montserrat";
import "@fontsource-variable/lexend";
import "@fontsource-variable/nunito";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/figtree";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/urbanist";
import "@fontsource-variable/archivo";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/syne";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource/fira-code/400.css";
import "@fontsource/fira-code/500.css";
import "@fontsource/fira-code/600.css";
import "@fontsource-variable/onest";
import "@fontsource-variable/public-sans";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/geist";
import "@fontsource-variable/lora";
import "@fontsource-variable/bitter";
import "@fontsource-variable/josefin-sans";
import "@fontsource-variable/caveat";
import "@fontsource/anton/400.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./styles.css";
import { App } from "./App";
import { OverlayView } from "./overlay/OverlayView";
import { SplashView } from "./splash/SplashView";

const hash = window.location.hash.toLowerCase();
const root = createRoot(document.getElementById("root")!);

if (hash.startsWith("#/overlay")) {
  root.render(
    <StrictMode>
      <OverlayView />
    </StrictMode>,
  );
} else if (hash.startsWith("#/splash")) {
  root.render(
    <StrictMode>
      <SplashView />
    </StrictMode>,
  );
} else {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
