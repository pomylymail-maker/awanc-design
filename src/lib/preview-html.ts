import { BASE_CSS, LIBS, TAILWIND_BROWSER, prepareModule } from "./preview-runtime";

/** A standalone HTML page that runs a design: React 18 + Tailwind v4 + lucide, framer-motion and recharts as ES modules. */
export function buildPreviewHtml(code: string) {
  const payload = JSON.stringify(prepareModule(code)).replace(/</g, "\\u003c");
  const importMap = JSON.stringify({ imports: LIBS });
  return `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<script type="importmap">${importMap}</script>
<script src="${TAILWIND_BROWSER}"></script>
<style type="text/tailwindcss">${BASE_CSS}</style>
<script src="https://unpkg.com/@babel/standalone@7.26.4/babel.min.js"></script>
<style>html,body{margin:0;min-height:100%}#err{font:13px/1.5 ui-monospace,monospace;color:#9a3412;padding:24px;white-space:pre-wrap}</style>
</head><body><div id="root"></div><script>
(function(){
  var src=${payload};
  function fail(e){var m=String(e&&e.message||e);document.body.innerHTML='<div id="err">Preview error\\n\\n'+m.replace(/</g,'&lt;')+'</div>';parent.postMessage({awanc:'error',message:m},'*');}
  window.addEventListener('error',function(e){fail(e.error||e.message)});
  window.addEventListener('unhandledrejection',function(e){fail(e.reason)});
  try{
    var out=Babel.transform(src,{presets:[["react",{runtime:"automatic"}]],sourceType:"module",filename:"App.jsx"}).code;
    var s=document.createElement('script');
    s.type='module';
    s.textContent=out+"\\n;parent.postMessage({awanc:'ready'},'*');";
    s.onerror=function(){fail('A design library failed to load. Check your connection and try again.')};
    document.body.appendChild(s);
  }catch(e){fail(e)}
})();
</script></body></html>`;
}
