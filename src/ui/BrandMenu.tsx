import { MainMenu } from "@excalidraw/excalidraw";

/**
 * Editor main menu with our own set of entries.
 * It leaves out the default "Excalidraw links" group.
 */
export function BrandMenu() {
  return (
    <MainMenu>
      <MainMenu.DefaultItems.SearchMenu />
      <MainMenu.DefaultItems.Help />
      <MainMenu.Separator />
      <MainMenu.DefaultItems.ChangeCanvasBackground />
    </MainMenu>
  );
}
