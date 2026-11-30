// The portrait and primary navigation are ready before the full catalogue is fetched.
function requestCatalogue() {
  const script = document.createElement('script');
  script.src = new URL('works-index.js', document.baseURI);
  script.onload = () => window.dispatchEvent(new Event('studio:index-ready'));
  document.head.append(script);
}
if (document.readyState === 'complete') requestCatalogue();
else window.addEventListener('load', requestCatalogue, {once:true});
