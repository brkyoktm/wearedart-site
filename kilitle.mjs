// Açık sayfayı AES-256-GCM ile şifreler, tarayıcıda şifreyle çözülen kilit ekranı üretir.
// Kullanım: node kilitle.mjs <acik.html> <cikti.html>   (şifre: .sifre dosyası, repoya girmez)
import { readFileSync, writeFileSync } from "node:fs";
import { randomBytes, pbkdf2Sync, createCipheriv } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [, , src, out] = process.argv;
const pw = readFileSync(join(dirname(fileURLToPath(import.meta.url)), ".sifre"), "utf8").trim();
const ITER = 300000;
const salt = randomBytes(16), iv = randomBytes(12);
const key = pbkdf2Sync(pw, salt, ITER, 32, "sha256");
const c = createCipheriv("aes-256-gcm", key, iv);
const ct = Buffer.concat([c.update(readFileSync(src)), c.final(), c.getAuthTag()]);
const b = x => x.toString("base64");

const page = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>DART · Novo Teslim Takibi</title>
<style>
:root{--bg:#f5f7fa;--fg:#172033;--muted:#5f6b80;--line:#d5dbe5;--card:#fff;--err:#c0392b}
@media (prefers-color-scheme:dark){:root{--bg:#0f141d;--fg:#e8edf5;--muted:#9aa6ba;--line:#2a3446;--card:#161d29;--err:#ff7b6b;color-scheme:dark}}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bg);color:var(--fg);font-family:-apple-system,"Segoe UI",Arial,sans-serif;padding:24px}
form{display:grid;gap:14px;width:min(340px,100%);text-align:center;justify-items:center}
img{width:min(260px,70vw);height:auto}p{margin:0;color:var(--muted)}
.row{display:flex;gap:8px;width:100%}
input{flex:1;min-width:0;font:inherit;padding:11px 13px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--fg)}
button{font:inherit;padding:11px 16px;border:0;border-radius:10px;background:var(--fg);color:var(--bg);cursor:pointer}
#err{color:var(--err);min-height:1.2em;font-size:.9em}
</style>
</head>
<body>
<form id="f" hidden>
  <img src="dart-logo.png" alt="DART" width="640" height="180">
  <p>Teslim takibini görmek için şifreyi girin.</p>
  <div class="row"><input id="pw" type="password" autocomplete="current-password" placeholder="Şifre" aria-label="Şifre" autofocus><button>Giriş</button></div>
  <div id="err" role="alert"></div>
</form>
<script>
const S="${b(salt)}",I="${b(iv)}",C="${b(ct)}",N=${ITER},K="novo-sifre";
const u=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0));
async function ac(pw){
  const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
  const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:u(S),iterations:N,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["decrypt"]);
  const html=new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:u(I)},key,u(C)));
  try{localStorage.setItem(K,pw)}catch(e){}
  document.open();document.write(html);document.close();
}
const f=document.getElementById("f");
f.onsubmit=async e=>{e.preventDefault();const err=document.getElementById("err");err.textContent="Açılıyor…";
  try{await ac(document.getElementById("pw").value)}catch(x){err.textContent="Şifre hatalı.";}};
(async()=>{let s=null;try{s=localStorage.getItem(K)}catch(e){}
  if(s){try{await ac(s);return}catch(e){try{localStorage.removeItem(K)}catch(_){}}}
  f.hidden=false;document.getElementById("pw").focus();})();
</script>
</body>
</html>
`;
writeFileSync(out, page);
console.log("kilitli sayfa yazıldı:", out);
