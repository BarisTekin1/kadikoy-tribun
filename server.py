#!/usr/bin/env python3
"""Kadıköy Tribün sunucusu: statik dosyalar + WebSocket odası. Ek paket gerekmez.

  python3 server.py                     -> http://localhost:1907 (yalnızca bu bilgisayar)
  HOST=0.0.0.0 PORT=8080 python3 server.py  -> ağdaki herkes bağlanabilir
"""
import asyncio, base64, gzip, hashlib, json, math, mimetypes, os, struct, time
from collections import deque
from pathlib import Path
from urllib.parse import unquote, urlsplit

from halisaha import HaliSaha

HOST = os.environ.get("HOST", "0.0.0.0" if "RENDER" in os.environ else "127.0.0.1")  # RENDER: render.com üzerinde tanımlıdır
PORT = int(os.environ.get("PORT", "1907"))
KOK = (Path(__file__).parent / "public").resolve()
EN_COK = 80
EN_COK_BAG = 400  # dosya isteyenler dahil aynı anda açık bağlantı
EN_COK_MESAJ = 90  # bir oyuncunun saniyede yollayabileceği mesaj
BAKIS = {"ten": 7, "yuz": 9, "sac": 14, "sr": 11, "sakal": 7, "boya": 8, "makyaj": 4, "boy": 4, "kilo": 3, "forma": 45, "no": 99,
         "ust": 7, "alt": 11, "ayk": 6, "atki": 16, "sapka": 13, "gozluk": 7, "aks": 6, "bayrak": 9, "pankart": 9}
SOVLAR = {"koreo": 13, "dalga": 0, "bayrak": 5, "mesale": 2, "isik": 0, "atki": 0, "lazer": 0, "yagmur": 2, "fisek": 0}
ANKET_DOSYA = Path(__file__).parent / "anketler.json"
OY_DOSYA = Path(__file__).parent / "oylar.json"
mimetypes.add_type("text/javascript", ".js")
mimetypes.add_type("image/webp", ".webp")

oyuncular = {}
mesajlar = deque(maxlen=40)
durum = {"mars": None, "sov": None}
sayac = 0
acik_bag = 0
sikisik = {}  # {dosya: (etiket, gzip verisi)}


def simdi():
    return int(time.time() * 1000)


def temiz(s, n):
    s = s if isinstance(s, str) else ""
    return " ".join("".join(c if c.isprintable() else " " for c in s).split())[:n]


def sayi(v, alt, ust):
    if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v):
        return 0
    return round(max(alt, min(ust, v)), 2)


def anket_oku():
    """anketler.json elle düzenlenir; bozuk kayıtlar atlanır."""
    try:
        ham = json.loads(ANKET_DOSYA.read_text("utf-8"))
    except FileNotFoundError:
        return {}
    except (ValueError, OSError) as e:
        print("anketler.json okunamadı:", e, flush=True)
        return {}
    r = {}
    for a in ham if isinstance(ham, list) else []:
        if not isinstance(a, dict):
            continue
        i, s = temiz(a.get("id"), 40), temiz(a.get("soru"), 120)
        l = a.get("secenekler")
        l = list(dict.fromkeys(x for x in (temiz(v, 60) for v in l) if x))[:8] if isinstance(l, list) else []
        if i and s and len(l) > 1:
            r[i] = {"id": i, "s": s, "o": l}
    return r


def oy_oku():
    try:
        h = json.loads(OY_DOSYA.read_text("utf-8"))
        return {a: {k: v for k, v in o.items() if isinstance(v, str)} for a, o in h.items() if isinstance(o, dict)}
    except FileNotFoundError:
        return {}
    except (ValueError, AttributeError, OSError) as e:
        yedek = OY_DOSYA.with_name(f"oylar.bozuk-{int(time.time())}.json")
        try:
            OY_DOSYA.replace(yedek)
        except OSError:
            pass
        print("oylar.json okunamadı, kenara alındı:", e, flush=True)
        return {}


anketler, oylar, oy_kirli = anket_oku(), oy_oku(), False  # oylar: {anket: {seçmen özeti: seçenek metni}}


def oy_yaz():
    global oy_kirli
    if oy_kirli:
        g = OY_DOSYA.with_name("oylar.json.tmp")
        try:
            g.write_text(json.dumps(oylar, ensure_ascii=False), "utf-8")
            g.replace(OY_DOSYA)
            oy_kirli = False
        except OSError as e:
            print("oylar yazılamadı:", e, flush=True)


def oy_say(i):
    v = list(oylar.get(i, {}).values())
    return [v.count(x) for x in anketler[i]["o"]]


def secmen(j):
    """Tarayıcının rastgele anahtarı düz hâliyle saklanmaz."""
    return hashlib.sha256(j.encode()).hexdigest()[:32] if isinstance(j, str) and 16 <= len(j) <= 64 else ""


class Oyuncu:
    def __init__(self, w):
        self.w, self.id, self.ad, self.k, self.secmen = w, 0, "", {}, ""
        self.p = [0, 0, 0, 0, 0, 0]
        self.kirli = False
        self.jeton, self.son = 12.0, time.monotonic()

    def izin(self, bedel=1.0):
        t = time.monotonic()
        self.jeton = min(12.0, self.jeton + (t - self.son) * 1.5)
        self.son = t
        if self.jeton < bedel:
            return False
        self.jeton -= bedel
        return True

    def ham(self, op, veri=b""):
        if self.w.is_closing():
            return
        if self.w.transport.get_write_buffer_size() > 1_000_000:
            self.w.transport.abort()  # çok geride kalan bağlantı
            return
        n = len(veri)
        bas = bytes([0x80 | op]) + (bytes([n]) if n < 126 else b"\x7e" + struct.pack(">H", n) if n < 65536 else b"\x7f" + struct.pack(">Q", n))
        self.w.write(bas + veri)

    def yolla(self, o):
        self.ham(1, json.dumps(o, ensure_ascii=False, separators=(",", ":")).encode())

    def ozet(self):
        return {"id": self.id, "ad": self.ad, "k": self.k, "p": self.p}


def herkese(o, haric=None):
    v = json.dumps(o, ensure_ascii=False, separators=(",", ":")).encode()
    for q in list(oyuncular.values()):
        if q is not haric:
            q.ham(1, v)


def yakindakiler(o):
    v = json.dumps(o, ensure_ascii=False, separators=(",", ":")).encode()
    for q in list(oyuncular.values()):
        if math.hypot(q.p[0], q.p[2] - 130) < 95:
            q.ham(1, v)


saha = HaliSaha(lambda e: yakindakiler({"t": "ho", **e}))


def kadro():
    return {"t": "hk", "k": [k.o.id if k.o else 0 for k in saha.q]}


def isle(o, m):
    global sayac, oy_kirli
    t = m.get("t")
    if t == "oysil":
        j = secmen(m.get("j"))
        if j and o.izin(2):
            for i, v in oylar.items():
                if v.pop(j, None) is not None:
                    oy_kirli = True
                    if i in anketler:
                        herkese({"t": "anket", "id": i, "n": oy_say(i)})
            o.yolla({"t": "oysilindi"})
        return
    if t == "gir":
        k = m.get("k") if isinstance(m.get("k"), dict) else {}
        o.k = {a: int(sayi(k.get(a), 0, u)) for a, u in BAKIS.items()}
        ad = temiz(m.get("ad"), 18) or "Taraftar"
        if o.id:
            if o.izin(2):
                o.ad = ad
                herkese({"t": "geldi", "o": o.ozet(), "g": 1}, o)
            return
        if len(oyuncular) >= EN_COK:
            o.yolla({"t": "dolu"})
            return
        o.ad = ad
        o.secmen = secmen(m.get("j"))
        sayac += 1
        o.id = sayac
        s = durum["mars"]
        if s and simdi() - s["z"] > 600_000:
            durum["mars"] = None
        o.yolla({"t": "hos", "id": o.id, "z": simdi(), "o": [q.ozet() for q in oyuncular.values()],
                 "m": list(mesajlar), "mars": durum["mars"], "sov": durum["sov"],
                 "anket": [{**a, "n": oy_say(i), "b": a["o"].index(b) if (b := oylar.get(i, {}).get(o.secmen)) in a["o"] else -1}
                           for i, a in anketler.items()]})
        o.yolla(kadro())
        oyuncular[o.id] = o
        herkese({"t": "geldi", "o": o.ozet()}, o)
        return
    if not o.id:
        return
    if t == "p":
        p = m.get("p")
        if isinstance(p, list) and len(p) == 6:
            o.p = [sayi(p[0], -400, 400), sayi(p[1], -5, 90), sayi(p[2], -400, 400), sayi(p[3], -7, 7),
                   int(sayi(p[4], 0, 10)), int(sayi(p[5], 0, 9))]
            o.kirli = True
    elif t == "s":
        metin = temiz(m.get("m"), 160)
        if metin and o.izin(1.5):
            r = {"t": "s", "id": o.id, "ad": o.ad, "m": metin}
            mesajlar.append({"ad": o.ad, "m": metin})
            herkese(r)
    elif t == "e":
        if o.izin():
            herkese({"t": "e", "id": o.id, "e": int(sayi(m.get("e"), 0, 9))}, o)
    elif t == "mars":
        if o.izin(3):
            a = temiz(m.get("a"), 120)
            durum["mars"] = {"a": a, "z": simdi() + 350, "ad": o.ad} if a else None
            herkese({"t": "mars", "s": durum["mars"], "ad": o.ad})
    elif t == "sov":
        n = m.get("n")
        if n in SOVLAR and o.izin(3):
            durum["sov"] = {"n": n, "v": int(sayi(m.get("v"), 0, SOVLAR[n])), "z": simdi() + 350, "ad": o.ad}
            herkese({"t": "sov", "s": durum["sov"]})
    elif t == "h":
        saha.komut(o, {"x": sayi(m.get("x"), -1, 1), "z": sayi(m.get("z"), -1, 1), "k": int(sayi(m.get("k"), 0, 1)),
                       "s": sayi(m.get("s"), 0, 1), "p": int(sayi(m.get("p"), 0, 1))})
    elif t == "hgir":
        if o.izin(2):
            if saha.gir(o):
                o.p[0], o.p[2] = 0, 130
                herkese(kadro())
            else:
                o.yolla({"t": "hdolu"})
    elif t == "hcik":
        if saha.cik(o):
            herkese(kadro())
    elif t == "oy":
        i, v = m.get("id"), m.get("v")
        if (o.secmen and isinstance(i, str) and i in anketler and isinstance(v, int) and not isinstance(v, bool)
                and 0 <= v < len(anketler[i]["o"]) and o.izin(1.5)):
            oylar.setdefault(i, {})[o.secmen] = anketler[i]["o"][v]
            oy_kirli = True
            o.yolla({"t": "oyum", "id": i, "v": v})
            herkese({"t": "anket", "id": i, "n": oy_say(i)})
    elif t == "pen":
        if o.izin(4):
            herkese({"t": "pen", "ad": o.ad, "g": int(sayi(m.get("g"), 0, 5))})


async def ws(r, w, bas):
    kaynak = urlsplit(bas.get("origin", "")).netloc
    anahtar = bas.get("sec-websocket-key", "")
    if not anahtar or (kaynak and kaynak not in (bas.get("host"), bas.get("x-forwarded-host"))):  # ikincisi: tünel ya da vekil sunucu arkası
        w.write(b"HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\nConnection: close\r\n\r\n")
        return
    kabul = base64.b64encode(hashlib.sha1((anahtar + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").encode()).digest()).decode()
    w.write(("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + kabul + "\r\n\r\n").encode())
    o = Oyuncu(w)
    sn, adet = 0, 0
    try:
        while True:
            b = await asyncio.wait_for(r.readexactly(2), 60)
            op, n = b[0] & 15, b[1] & 127
            if n == 126:
                n = struct.unpack(">H", await r.readexactly(2))[0]
            if n > 4096 or not b[1] & 128 or not b[0] & 128:
                break
            maske = await r.readexactly(4)
            veri = bytes(c ^ maske[i & 3] for i, c in enumerate(await r.readexactly(n)))
            if op == 8:
                break
            t = int(time.monotonic())
            sn, adet = t, adet + 1 if t == sn else 1
            if adet > EN_COK_MESAJ:
                break
            if op == 9:
                o.ham(10, veri)
            elif op == 1:
                try:
                    m = json.loads(veri)
                except (ValueError, RecursionError):
                    continue
                if isinstance(m, dict):
                    isle(o, m)
    except (asyncio.IncompleteReadError, asyncio.TimeoutError, ConnectionError):
        pass
    finally:
        if oyuncular.pop(o.id, None):
            if saha.cik(o):
                herkese(kadro())
            herkese({"t": "gitti", "id": o.id})


def varliklar():
    def liste(d, uz):
        y = KOK / "varlik" / d
        return sorted(f.name for f in y.iterdir() if f.suffix.lower() in uz and f.is_file()) if y.is_dir() else []
    def logo(ad):
        return next((f for f in liste("", {".png", ".webp", ".svg", ".jpg"}) if f.lower().startswith(ad + ".")), None)
    return {"arma": logo("arma"), "yil120": logo("yil120"),
            "marslar": liste("marslar", {".mp3", ".m4a", ".ogg", ".wav"}),
            "goruntuler": liste("goruntuler", {".mp4", ".webm", ".jpg", ".jpeg", ".png", ".webp"})}


async def dosya(w, yontem, yol, bas):
    def cevap(kod, tur, uz, ek=""):
        w.write(f"HTTP/1.1 {kod}\r\nContent-Type: {tur}\r\nContent-Length: {uz}\r\nCache-Control: no-cache\r\n"
                f"X-Content-Type-Options: nosniff\r\nConnection: close\r\n{ek}\r\n".encode())
    if yol == "/api/varliklar":
        g = json.dumps(varliklar()).encode()
        cevap("200 OK", "application/json", len(g))
        w.write(g if yontem == "GET" else b"")
        return
    try:
        f = (KOK / unquote(yol).lstrip("/")).resolve()
        if f.is_dir():
            f = f / "index.html"
        ok = KOK in f.parents and f.is_file()
    except (ValueError, OSError):
        ok = False
    if not ok or yontem not in ("GET", "HEAD"):
        cevap("404 Not Found", "text/plain", 0)
        return
    boy = f.stat().st_size
    a, b, kod, ek = 0, boy - 1, "200 OK", "Accept-Ranges: bytes\r\n"
    ar = bas.get("range", "")
    if ar.startswith("bytes=") and "," not in ar and boy:
        x, _, y = ar[6:].partition("-")
        try:
            a, b = (int(x), min(int(y), boy - 1) if y else boy - 1) if x else (max(0, boy - int(y)), boy - 1)
        except ValueError:
            pass
        if not 0 <= a <= b:
            cevap("416 Range Not Satisfiable", "text/plain", 0)
            return
        kod, ek = "206 Partial Content", ek + f"Content-Range: bytes {a}-{b}/{boy}\r\n"
    st = f.stat()
    etiket = f'"{st.st_mtime_ns:x}-{boy:x}"'
    ek += f"ETag: {etiket}\r\n"
    if kod == "200 OK" and etiket in bas.get("if-none-match", ""):
        w.write(f"HTTP/1.1 304 Not Modified\r\nETag: {etiket}\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n".encode())
        return
    tur = mimetypes.guess_type(f.name)[0] or "application/octet-stream"
    if kod == "200 OK" and f.suffix in (".js", ".css", ".html") and "gzip" in bas.get("accept-encoding", ""):
        if sikisik.get(f, ("",))[0] != etiket:
            sikisik[f] = (etiket, gzip.compress(f.read_bytes(), 6))
        g = sikisik[f][1]
        cevap(kod, tur + "; charset=utf-8", len(g), f"ETag: {etiket}\r\nContent-Encoding: gzip\r\nVary: Accept-Encoding\r\n")
        w.write(g if yontem == "GET" else b"")
        return
    cevap(kod, tur + ("; charset=utf-8" if tur.startswith("text/") else ""), b - a + 1, ek)
    if yontem == "GET":
        with f.open("rb") as h:
            h.seek(a)
            kalan = b - a + 1
            while kalan > 0:
                p = h.read(min(65536, kalan))
                if not p:
                    break
                kalan -= len(p)
                w.write(p)
                await w.drain()


async def baglan(r, w):
    global acik_bag
    acik_bag += 1
    try:
        if acik_bag > EN_COK_BAG:
            return
        ham = await asyncio.wait_for(r.readuntil(b"\r\n\r\n"), 15)
        satir = ham.decode("latin-1").split("\r\n")
        yontem, hedef, _ = satir[0].split(" ", 2)
        bas = {a.strip().lower(): b.strip() for a, _, b in (s.partition(":") for s in satir[1:] if s)}
        yol = urlsplit(hedef).path
        if yol == "/ws":
            await ws(r, w, bas)
        else:
            await dosya(w, yontem, yol, bas)
        await w.drain()
    except (asyncio.IncompleteReadError, asyncio.LimitOverrunError, asyncio.TimeoutError, ConnectionError, ValueError):
        pass
    finally:
        acik_bag -= 1
        w.close()


async def nabiz():
    while True:
        await asyncio.sleep(0.1)
        p = []
        for q in oyuncular.values():
            if q.kirli:
                p.append([q.id] + q.p)
                q.kirli = False
        if p:
            herkese({"t": "p", "p": p})


async def yoklama():
    """Kıpırdamayan oyuncu düşmesin: tarayıcı ping'e kendiliğinden yanıt verir."""
    while True:
        await asyncio.sleep(20)
        for q in list(oyuncular.values()):
            q.ham(9)


async def mac_dongusu():
    son, n = time.monotonic(), 0
    while True:
        await asyncio.sleep(1 / 30)
        t = time.monotonic()
        dt, son = min(0.1, t - son), t
        if saha.durum == "bekle":
            continue
        saha.adim(dt)
        dusen = saha.dusenler()
        for o in dusen:
            saha.cik(o)
        if dusen:
            herkese(kadro())
        n += 1
        if n % 2 == 0:
            yakindakiler(saha.ozet())


async def oy_dongusu():
    while True:
        await asyncio.sleep(1)
        oy_yaz()


async def ana():
    s = await asyncio.start_server(baglan, HOST, PORT)
    gorevler = [asyncio.ensure_future(nabiz()), asyncio.ensure_future(mac_dongusu()), asyncio.ensure_future(oy_dongusu()),
                asyncio.ensure_future(yoklama())]
    print(f"Kadıköy Tribün hazır: http://localhost:{PORT}", flush=True)
    async with s:
        await asyncio.gather(s.serve_forever(), *gorevler)


if __name__ == "__main__":
    try:
        asyncio.run(ana())
    except KeyboardInterrupt:
        pass
    finally:
        oy_yaz()
