import { WelcomeScreen } from "@excalidraw/excalidraw";

/**
 * Welcome screen shown on an empty canvas.
 * It replaces the default Excalidraw logo and heading with our icon and name.
 */
export function BrandWelcome() {
  return (
    <WelcomeScreen>
      <WelcomeScreen.Center>
        <WelcomeScreen.Center.Logo>
          <img className="brand-welcome-logo" src="/icons/appIcon.svg" alt="" />
        </WelcomeScreen.Center.Logo>
        <WelcomeScreen.Center.Heading>
          <span className="brand-welcome-name">ocawhiteboard</span>
        </WelcomeScreen.Center.Heading>
        <WelcomeScreen.Center.Menu>
          <WelcomeScreen.Center.MenuItemHelp />
        </WelcomeScreen.Center.Menu>
      </WelcomeScreen.Center>
      <WelcomeScreen.Hints.MenuHint />
      <WelcomeScreen.Hints.ToolbarHint />
      <WelcomeScreen.Hints.HelpHint />
    </WelcomeScreen>
  );
}
