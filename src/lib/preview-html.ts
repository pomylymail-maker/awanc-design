export function toRunnable(code: string) {
  return code
    .replace(/^\s*import[\s\S]*?from\s+["']react["'];?\s*$/gm, "")
    .replace(/^\s*import\s+["'][^"']+["'];?\s*$/gm, "")
    .replace(/export\s+default\s+function\s+App/, "function App")
    .replace(/export\s+default\s+App\s*;?/, "");
}

export function buildPreviewHtml(code: string) {
  const payload = JSON.stringify(toRunnable(code)).replace(/</g, "\\u003c");
  return `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<script src="https://cdn.tailwindcss.com"></script>
<script crossorigin src="https://unpkg.com/react@18.3.1/umd/react.production.min.js"></script>
<script crossorigin src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js"></script>
<script src="https://unpkg.com/@babel/standalone@7.26.4/babel.min.js"></script>
<style>html,body{margin:0;min-height:100%}#err{font:13px/1.5 ui-monospace,monospace;color:#9a3412;padding:24px;white-space:pre-wrap}</style>
</head><body><div id="root"></div><script>
(function(){
  var src=${payload};
  var hooks="const {useState,useEffect,useRef,useMemo,useCallback,useReducer,useContext,createContext,Fragment,useLayoutEffect,useId}=React;\\n";
  function fail(e){document.body.innerHTML='<div id="err">Preview error\\n\\n'+String(e&&e.message||e)+'</div>';parent.postMessage({awanc:'error',message:String(e&&e.message||e)},'*');}
  window.addEventListener('error',function(e){fail(e.error||e.message)});
  try{
    var out=Babel.transform(hooks+src+"\\n;window.__App=App;",{presets:["react"]}).code;
    new Function(out)();
    ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(window.__App));
    parent.postMessage({awanc:'ready'},'*');
  }catch(e){fail(e)}
})();
</script></body></html>`;
}
