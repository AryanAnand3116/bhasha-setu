/**
 * Applies the saved theme before first paint so a dark-mode user never sees a
 * white flash. Runs as a blocking inline script on purpose.
 */
export function ThemeInit() {
  const js = `try{var t=localStorage.getItem('bs.theme');if(t&&t!=='system')document.documentElement.setAttribute('data-theme',t)}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}
