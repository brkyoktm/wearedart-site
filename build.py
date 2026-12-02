"""teslim_rehberi/site → wearedart.co/novo. Kullanım: python3 build.py (sonra git commit + push). Sayfa .sifre ile şifrelenir.."""
import os, shutil, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "Novo Nordisk", "teslim_rehberi")
# veriyi script'ten yeniden üret (yalnızca site JSON'u)
subprocess.run([sys.executable, os.path.join(SRC, "rehber_excel.py"), os.path.join(SRC, "files.json"), os.devnull, "--sadece-site"], check=True)
body = open(os.path.join(SRC, "site", "index.html"), encoding="utf-8").read()
page = ('<!doctype html>\n<html lang="tr">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        '<meta name="robots" content="noindex">\n'
        '<style>*,*::before,*::after{box-sizing:border-box}body{margin:0}[hidden]{display:none!important}</style>\n'
        '</head>\n<body>\n' + body + '\n</body>\n</html>\n')
# veriyi sayfaya göm, sonra tümünü şifrele (repoda açık veri kalmaz; şifre .sifre dosyasında)
data = open(os.path.join(SRC, "site", "rehber.json"), encoding="utf-8").read().replace("</", "<\\/")
fetch_call = 'fetch("rehber.json", { cache: "no-store" }).then(r => r.json())'
assert fetch_call in page, "rehber.json fetch satırı bulunamadı"
page = page.replace(fetch_call, "Promise.resolve(" + data + ")")
page = page.replace("<head>\n", "<head>\n<title>DART · Novo Teslim Takibi</title>\n", 1)
plain = os.path.join(HERE, ".novo_acik.html")
open(plain, "w", encoding="utf-8").write(page)
subprocess.run(["node", os.path.join(HERE, "kilitle.mjs"), plain, os.path.join(HERE, "novo", "index.html")], check=True)
os.remove(plain)
if os.path.exists(os.path.join(HERE, "novo", "rehber.json")): os.remove(os.path.join(HERE, "novo", "rehber.json"))
shutil.copy(os.path.join(SRC, "site", "dart-logo.png"), os.path.join(HERE, "novo", "dart-logo.png"))
print("novo/ güncellendi")
