# Testid

Automaattestid käivitavad rakenduse headless Chrome'is alamteel `/m4t/` (nagu GitHub Pagesis). Open-Meteo asendatakse testvastusega, muud välisvõrgu päringud blokeeritakse. Päris võrku ega päris andmeid ei kasutata.

Eeldused: Python 3, `pip install playwright pillow piexif`, Chrome või Chromium (tee keskkonnamuutujas `M4T_CHROME`).

```
python3 tests/acceptance.py .                # kõik vastuvõtutestid → results.json
python3 tests/acceptance.py . B4,B5,B8       # valitud testid
python3 tests/probe.py . > probe.json        # otsustusvärava stsenaariumid (sobib ka baasversioonile)
```

B10 ja C5 võrdlevad faile baasversiooniga: määra `M4T_BASELINE=/tee/baseline`.
