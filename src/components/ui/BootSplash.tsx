/**
 * Full-screen splash shown on every hard page load (first visit, refresh,
 * opening a link). It is plain server HTML + a tiny inline script, so it is
 * visible before React hydrates and disappears once the page has loaded.
 * Client-side navigation is covered by the `loading.tsx` files instead.
 */
const BOOT_SCRIPT = `(function(){
var d=document.documentElement,t0=Date.now(),done=0;
function go(){if(done)return;done=1;setTimeout(function(){d.setAttribute('data-booted','')},Math.max(0,500-(Date.now()-t0)))}
function ready(){var f=document.fonts&&document.fonts.ready;f?f.then(go,go):go()}
document.readyState==='complete'?ready():window.addEventListener('load',ready);
setTimeout(go,4500);
})();`;

export default function BootSplash() {
  return (
    <>
      <link rel="preload" as="image" href="/logo-256.png" />
      <div id="fl-boot" aria-hidden suppressHydrationWarning>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-256.png" alt="" width={96} height={96} className="fb-mark" />
        <i className="fb-line">
          <b />
        </i>
      </div>
      <noscript>
        <style>{"#fl-boot{display:none}"}</style>
      </noscript>
      <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
    </>
  );
}
