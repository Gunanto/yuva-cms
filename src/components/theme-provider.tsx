import { ThemeSettings, generateThemeCSS } from "@/lib/theme";

interface ThemeProviderProps {
  settings: ThemeSettings;
  children: React.ReactNode;
}

export function ThemeProvider({ settings, children }: ThemeProviderProps) {
  const themeCSS = generateThemeCSS(settings);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: themeCSS }} />
      {children}
    </>
  );
}
