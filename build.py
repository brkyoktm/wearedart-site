"""teslim_rehberi/site → wearedart.co/novo. Kullanım: python3 build.py (sonra git commit + push)."""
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
open(os.path.join(HERE, "novo", "index.html"), "w", encoding="utf-8").write(page)
shutil.copy(os.path.join(SRC, "site", "rehber.json"), os.path.join(HERE, "novo", "rehber.json"))
shutil.copy(os.path.join(SRC, "site", "dart-logo.png"), os.path.join(HERE, "novo", "dart-logo.png"))
print("novo/ güncellendi")
