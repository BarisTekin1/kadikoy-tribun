"""5'e 5 maç motoru. Top, botlar ve skor sunucuda hesaplanır; boş yerleri botlar doldurur."""
import math
import random

EN, BOY = 20.0, 12.0          # yarı ölçüler (m)
KALE, UST = 2.5, 2.0          # kale yarı genişliği, yüksekliği
SURE = 180
DIZ = [(-19.0, 0), (-10, -5), (-9, 5), (1, -6), (4, 4)]


def sik(v, a, b):
    return max(a, min(b, v))


class Kisi:
    def __init__(self, i):
        self.i, self.tk, self.no = i, i // 5, i % 5
        self.y = 1 if self.tk == 0 else -1     # hücum yönü
        self.x = self.z = self.r = self.h = 0.0
        self.o = None                          # bağlı oyuncu
        self.g = (0.0, 0.0, 0)                 # girdi
        self.son = 0.0
        self.kilit = self.kay = self.karar = 0.0


class HaliSaha:
    def __init__(self, olay=lambda e: None):
        self.q = [Kisi(i) for i in range(10)]
        self.olay, self.t = olay, 0.0
        self.durum, self.say, self.kalan, self.gol = "bekle", 0.0, SURE, [0, 0]
        self.basla(0)

    # --- katılım
    def insan(self):
        return [k for k in self.q if k.o]

    def bul(self, o):
        return next((k for k in self.q if k.o is o), None)

    def gir(self, o):
        if self.bul(o):
            return True
        say = [sum(1 for k in self.insan() if k.tk == t) for t in (0, 1)]
        for t in sorted((0, 1), key=lambda t: say[t]):
            for no in (4, 3, 2, 1):
                k = self.q[t * 5 + no]
                if not k.o:
                    k.o, k.g, k.son = o, (0.0, 0.0, 0), self.t
                    if self.durum == "bekle":
                        self.yeni()
                    return True
        return False

    def cik(self, o):
        k = self.bul(o)
        if not k:
            return False
        k.o = None
        if not self.insan():
            self.durum = "bekle"
        return True

    # --- akış
    def yeni(self):
        self.gol, self.kalan = [0, 0], SURE
        self.basla(random.randint(0, 1))

    def basla(self, tk):
        for k in self.q:
            x, z = DIZ[k.no]
            k.x, k.z, k.r, k.h = k.y * min(x, -1.5), k.y * z, k.y * math.pi / 2, 0
            k.kilit = k.kay = 0
        self.b, self.v = [0.0, 0.11, 0.0], [0.0, 0.0, 0.0]
        k = self.q[tk * 5 + 4]
        k.x, k.z = -k.y * 0.6, 0.0
        self.sahip, self.vuran, self.alici = k, k, None
        if self.durum != "bekle" or self.insan():
            self.durum, self.say = "hazir", 3.0

    def adim(self, dt):
        self.t += dt
        if self.durum == "bekle":
            return
        if self.durum != "oyun":
            self.say -= dt
            if self.say <= 0:
                if self.durum == "hazir":
                    self.durum = "oyun"
                    self.olay({"e": "duduk"})
                elif self.durum == "gol":
                    self.basla(1 - self.golcu)
                else:
                    self.yeni()
            for k in self.q:
                k.h = 0
            if self.durum == "gol":
                self.top(dt)
            return
        self.kalan -= dt
        if self.kalan <= 0:
            self.durum, self.say, self.kalan = "bitti", 9.0, 0
            self.olay({"e": "bitti"})
            return
        avci = {}
        for t in (0, 1):
            avci[t] = min((k for k in self.q if k.tk == t and k.no and not k.o), key=self.uz, default=None)
        for k in self.q:
            self.oyna(k, dt, avci[k.tk])
        self.ayir()
        self.top(dt)
        self.kap(dt)

    def uz(self, k):
        return math.hypot(k.x - self.b[0], k.z - self.b[2])

    def yuru(self, k, dx, dz, hiz, dt):
        n = math.hypot(dx, dz)
        if n < 0.05:
            k.h = 0
            return
        if k.kay > self.t:
            hiz = 7.5
        adim = min(hiz * dt, n) if not k.o else hiz * min(1, n) * dt
        k.h = adim / dt
        k.r = math.atan2(dx, dz)
        k.x = sik(k.x + dx / n * adim, -EN + 0.3, EN - 0.3)
        k.z = sik(k.z + dz / n * adim, -BOY + 0.3, BOY - 0.3)

    def ayir(self):
        for i, a in enumerate(self.q):
            for c in self.q[i + 1:]:
                dx, dz = c.x - a.x, c.z - a.z
                n = math.hypot(dx, dz)
                if 0.001 < n < 0.6:
                    p = (0.6 - n) / 2 / n
                    a.x, a.z, c.x, c.z = a.x - dx * p, a.z - dz * p, c.x + dx * p, c.z + dz * p

    # --- oyuncu kararları
    def oyna(self, k, dt, avci):
        s = self.sahip
        if k.o:
            gx, gz, kos = k.g
            self.yuru(k, gx, gz, (4.9 if s is k else 5.6) if kos else 4.3, dt)
            return
        bx, _, bz = self.b
        if k.no == 0:
            if s is k:
                k.h = 0
                if self.t > k.karar:
                    self.pas(k)
                return
            hx, hz = -k.y * 19.1, sik(bz * 0.5, -2.1, 2.1)
            if abs(self.v[0]) > 6 and self.v[0] * k.y < 0:      # gelen şut
                sr = (hx - bx) / self.v[0]
                if 0 < sr < 1.5:
                    hz = sik(bz + self.v[2] * sr, -2.4, 2.4)
            if not s and self.uz(k) < 3.5 and math.hypot(self.v[0], self.v[2]) < 6:
                hx, hz = bx, bz
            self.yuru(k, hx - k.x, hz - k.z, 4.4, dt)
            return
        rakip = min((q for q in self.q if q.tk != k.tk), key=lambda q: math.hypot(q.x - k.x, q.z - k.z))
        ru = math.hypot(rakip.x - k.x, rakip.z - k.z)
        if s is k:
            gx, gz = k.y * EN - k.x, -k.z
            u = math.hypot(gx, gz)
            if self.t > k.karar:
                k.karar = self.t + random.uniform(0.35, 0.7)
                if u < 7 or (u < 12.5 and random.random() < 0.4):
                    self.sut(k, random.uniform(0.35, 0.8), random.uniform(-2.7, 2.7))
                    return
                if ru < 2.2 and random.random() < 0.65 or random.random() < 0.12:
                    self.pas(k)
                    return
            if ru < 2.6 and (rakip.x - k.x) * k.y > 0:
                gz += (3 if k.z >= rakip.z else -3) * 1.6
                gx *= 0.5
            self.yuru(k, gx, gz, 4.3, dt)
        elif k is avci and (not s or s.tk != k.tk) or k is self.alici:
            hx, hz = self.onunu_kes(k, 5.0)
            self.yuru(k, hx - k.x, hz - k.z, 5.0, dt)
        else:
            x, z = DIZ[k.no]
            hucum = 4 if s and s.tk == k.tk else -2
            hx = sik(k.y * (x + hucum) + bx * 0.6, -17, 17)
            hz = sik(k.y * z + bz * 0.25 + math.sin(self.t * 0.8 + k.i) * 1.5, -11, 11)
            self.yuru(k, hx - k.x, hz - k.z, 4.3, dt)

    def onunu_kes(self, k, hiz):
        """Oyuncunun topa en erken yetişebileceği nokta."""
        x = z = 0.0
        for i in range(16):
            t = i * 0.12
            f = (1 - math.exp(-t)) if not self.sahip else 0.0
            x = sik(self.b[0] + self.v[0] * f, -EN + 0.4, EN - 0.4)
            z = sik(self.b[2] + self.v[2] * f, -BOY + 0.4, BOY - 0.4)
            if math.hypot(x - k.x, z - k.z) <= hiz * t + 0.5:
                break
        return x, z

    # --- topa vuruş
    def vur(self, k, dx, dz, hiz, vy):
        n = math.hypot(dx, dz) or 1
        self.v = [dx / n * hiz, vy, dz / n * hiz]
        self.sahip, self.vuran, self.alici = None, k, None
        k.kilit = self.t + 0.4
        self.olay({"e": "vur"})

    def sut(self, k, guc, hedef=None):
        fx, fz = math.sin(k.r), math.cos(k.r)
        gx = k.y * EN - k.x
        if hedef is None and fx * k.y > 0.45:           # kaleye bakıyorsa nişan yardımı
            hedef = sik(k.z + fz / abs(fx) * abs(gx), -3.0, 3.0) * 0.85
        if hedef is not None:
            fx, fz = gx, hedef - k.z
        hiz = 9 + 13 * guc
        sr = max(0.1, math.hypot(gx, fz) / hiz)
        vy = 4.9 * sr + random.uniform(0.0, 1.0 + 1.3 * guc) / sr * 0.8
        self.vur(k, fx, fz + random.uniform(-0.06, 0.06) * abs(gx) * guc, hiz, min(vy, 7))

    def pas(self, k):
        fx, fz = math.sin(k.r), math.cos(k.r)

        def puan(q):
            dx, dz = q.x - k.x, q.z - k.z
            n = math.hypot(dx, dz) or 1
            yon = (dx * fx + dz * fz) / n
            bos = min(math.hypot(r.x - q.x, r.z - q.z) for r in self.q if r.tk != k.tk)
            return (yon * 4 if k.o else dx * k.y * 0.12) + min(bos, 4) - abs(n - 8) * 0.12 + (0.8 if q.o else 0)
        q = max((q for q in self.q if q.tk == k.tk and q is not k and q.no), key=puan)
        dx, dz = q.x + math.sin(q.r) * q.h * 0.4 - k.x, q.z + math.cos(q.r) * q.h * 0.4 - k.z
        u = math.hypot(dx, dz)
        self.vur(k, dx, dz, sik(5 + u * 0.95, 7, 18), 0.6 if u < 11 else 3.5)
        self.alici = q

    def komut(self, o, m):
        k = self.bul(o)
        if not k:
            return
        k.son = self.t
        x, z = m["x"], m["z"]
        n = max(1.0, math.hypot(x, z))
        k.g = (x / n, z / n, m["k"])
        if self.durum != "oyun":
            return
        s = self.sahip
        if m["s"] > 0:
            if s is k:
                self.sut(k, sik(m["s"], 0.1, 1))
            elif k.kay + 1.0 < self.t:                  # top yoksa müdahale
                k.kay = self.t + 0.3
                if s and s.tk != k.tk and s.no and self.uz(k) < 1.7 and random.random() < 0.45:
                    self.al(k)
        elif m["p"]:
            if s is k:
                self.pas(k)
            elif s and s.tk == k.tk and not s.o:        # bottan pas iste
                dx, dz = k.x - s.x, k.z - s.z
                self.vur(s, dx, dz, sik(5 + math.hypot(dx, dz) * 0.95, 7, 18), 0.6)
                self.alici = k

    # --- top
    def al(self, k):
        if self.sahip:
            self.sahip.kilit = self.t + 0.8
        self.sahip, self.alici = k, None
        self.v = [0.0, 0.0, 0.0]
        k.karar = self.t + (random.uniform(0.7, 1.2) if k.no == 0 else random.uniform(0.3, 0.7))

    def top(self, dt):
        b, v, s = self.b, self.v, self.sahip
        if s:
            f = 1 if self.durum == "oyun" else 0
            hx, hz = s.x + math.sin(s.r) * 0.55, s.z + math.cos(s.r) * 0.55
            q = min(1, dt * 18) if f else 1
            b[0] = sik(b[0] + (hx - b[0]) * q, -EN + 0.12, EN - 0.12)
            b[2] = sik(b[2] + (hz - b[2]) * q, -BOY + 0.12, BOY - 0.12)
            b[1] = 0.9 if s.no == 0 else 0.11
            return
        for i in range(3):
            b[i] += v[i] * dt
        v[1] -= 9.8 * dt
        if b[1] < 0.11:
            b[1] = 0.11
            v[1] = -v[1] * 0.5 if v[1] < -1 else 0
        f = math.exp(-(1.0 if b[1] < 0.2 else 0.1) * dt)
        v[0] *= f
        v[2] *= f
        if abs(b[2]) > BOY - 0.11:
            b[2] = math.copysign(BOY - 0.11, b[2])
            v[2] *= -0.5
        if self.durum == "gol":
            b[0] = sik(b[0], -EN - 1.2, EN + 1.2)
            b[2] = sik(b[2], -KALE + 0.1, KALE - 0.1)
            return
        if abs(b[0]) > EN:
            if abs(b[2]) < KALE and b[1] < UST:
                tk = 0 if b[0] > 0 else 1
                self.gol[tk] += 1
                self.golcu, self.durum, self.say = tk, "gol", 3.2
                k = self.vuran
                self.olay({"e": "gol", "tk": tk, "kim": k.i if k.tk == tk else -1})
            else:
                b[0] = math.copysign(EN - 0.11, b[0])
                v[0] *= -0.5

    def kap(self, dt):
        if self.durum != "oyun":
            return
        s = self.sahip
        if s and s.no == 0:
            return
        for k in sorted(self.q, key=self.uz):
            u = self.uz(k)
            if u > 1.15:
                break
            if k is s or k.kilit > self.t:
                continue
            if s:
                if k.tk != s.tk and u < 0.95 and random.random() < dt * (3 if k.no == 0 else 1.5):
                    self.al(k)
                    return
                continue
            hiz = math.hypot(self.v[0], self.v[2])
            if k.no == 0 and self.b[1] < 2.1:
                if random.random() < sik(1.4 - hiz * 0.04, 0.45, 1):
                    self.al(k)
                    return
                k.kilit = self.t + 0.6
            elif u < 0.95 and self.b[1] < 1.2:
                if hiz < 13 or random.random() < 0.25:
                    self.al(k)
                    return
                k.kilit = self.t + 0.4

    def dusenler(self):
        """Girdi göndermeyi bırakanların yerini bota verir."""
        return [k.o for k in self.insan() if self.t - k.son > 6]

    def ozet(self):
        return {"t": "hs", "d": self.durum, "s": math.ceil(self.kalan), "n": math.ceil(max(0, self.say)), "g": self.gol,
                "b": [round(c, 2) for c in self.b], "o": self.sahip.i if self.sahip else -1,
                "q": [[round(k.x, 2), round(k.z, 2), round(k.r, 2), round(k.h, 1), 1 if k.kay > self.t else 0] for k in self.q]}
