import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, Mesh, Group, MeshStandardMaterial, MeshBasicMaterial,
  PlaneGeometry, SphereGeometry, LatheGeometry, CylinderGeometry, BoxGeometry, TorusGeometry, Vector2, Vector3, SplineCurve,
  SpotLight, HemisphereLight, DirectionalLight, CanvasTexture, SRGBColorSpace, PCFSoftShadowMap, NeutralToneMapping,
  MathUtils, type Material, type Object3D,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export interface OdaIcerik {
  soru: string
  cevap: string
  dosyalar: { ad: string; renk: string }[]
}

export interface Oda {
  ayarla: (ilerleme: number) => void
  bak: (x: number, y: number) => void
  boyutla: () => void
  calistir: (acik: boolean) => void
  kapat: () => void
}

const DUVAR = 0x0b3534
const { clamp, lerp } = MathUtils

/** a–b aralığında 0'dan 1'e yumuşak geçiş */
const gec = (p: number, a: number, b: number) => {
  const t = clamp((p - a) / (b - a), 0, 1)
  return t * t * t * (t * (t * 6 - 15) + 10)
}

function satirlar(ctx: CanvasRenderingContext2D, metin: string, en: number) {
  const out: string[] = []
  let satir = ''
  for (const k of metin.split(' ')) {
    const dene = satir ? `${satir} ${k}` : k
    if (ctx.measureText(dene).width > en && satir) { out.push(satir); satir = k } else satir = dene
  }
  out.push(satir)
  return out
}

function yaziDokusu(w: number, h: number, zemin: string, metin: string, punto: number, ortala = false) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const ctx = c.getContext('2d')!
  ctx.fillStyle = zemin
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#102B2A'
  ctx.font = `620 ${punto}px "Mona Sans Variable", system-ui, sans-serif`
  ctx.letterSpacing = `${-punto * 0.025}px`
  ctx.textBaseline = 'alphabetic'
  const pay = w * 0.08
  const ls = satirlar(ctx, metin, w - pay * 2)
  const ara = punto * 1.16
  let y = ortala ? (h - ls.length * ara) / 2 + punto * 0.95 : pay + punto * 0.8
  for (const l of ls) { ctx.fillText(l, pay, y); y += ara }
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** Dar ekranda aynı kadrajı korumak için kamera anahtarları iki takım. */
const KAMERA = {
  genis: [
    { p: 0, k: [1.5, 2.7, 7.5], b: [-1.6, 1.75, 0], f: 38 },
    { p: 0.3, k: [0, 1.62, 3.1], b: [0, 1.42, -1], f: 42 },
    { p: 0.44, k: [0, 1.7, 2.5], b: [0.0, 1.3, -0.6], f: 42 },
    { p: 0.56, k: [-0.68, 3.4, 1.7], b: [-0.68, 1.0, 0.3], f: 40 },
    { p: 0.74, k: [-0.68, 3.4, 1.7], b: [-0.68, 1.0, 0.3], f: 40 },
    { p: 1, k: [0, 6.6, 0.95], b: [0, 1, 0.1], f: 42 },
  ],
  dar: [
    { p: 0, k: [0, 3.1, 9.6], b: [0, 2.35, 0], f: 46 },
    { p: 0.3, k: [0, 1.95, 6.3], b: [0, 1.35, -1], f: 50 },
    { p: 0.44, k: [0, 2.05, 5], b: [0, 1.15, -0.6], f: 50 },
    { p: 0.56, k: [0, 4.9, 1.95], b: [0, 1.0, 0.72], f: 46 },
    { p: 0.74, k: [0, 4.9, 1.95], b: [0, 1.0, 0.72], f: 46 },
    { p: 1, k: [0, 12.4, 1.5], b: [0, 1, 0.75], f: 46 },
  ],
}

export function odaKur(tuval: HTMLCanvasElement, icerik: OdaIcerik): Oda {
  const cizer = new WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' })
  cizer.shadowMap.enabled = true
  cizer.shadowMap.type = PCFSoftShadowMap
  cizer.toneMapping = NeutralToneMapping
  cizer.toneMappingExposure = 1

  const sahne = new Scene()
  sahne.background = new Color(DUVAR)
  sahne.fog = new Fog(DUVAR, 9, 17)
  const kamera = new PerspectiveCamera(38, 1, 0.1, 40)

  const mat = (renk: string | number, puruz = 0.8) => new MeshStandardMaterial({ color: renk, roughness: puruz })
  const koy = (ata: Object3D, g: Mesh['geometry'], m: Material | Material[], x = 0, y = 0, z = 0, golge = true) => {
    const n = new Mesh(g, m)
    n.position.set(x, y, z)
    n.castShadow = golge
    n.receiveShadow = true
    ata.add(n)
    return n
  }

  // Oda
  const zemin = koy(sahne, new PlaneGeometry(40, 30), mat(0x0f4341, 0.95), 0, 0, 0, false)
  zemin.rotation.x = -Math.PI / 2
  koy(sahne, new PlaneGeometry(40, 14), mat(0x11504c, 0.95), 0, 7, -3.4, false)
  koy(sahne, new BoxGeometry(40, 0.16, 0.05), mat(0x0a302f), 0, 0.08, -3.37, false)

  // Masa
  const masaM = mat(0x1d6a63, 0.5)
  koy(sahne, new RoundedBoxGeometry(5, 0.09, 1.75, 4, 0.03), masaM, 0, 0.955, 0)
  koy(sahne, new BoxGeometry(4.5, 0.62, 0.05), mat(0x15534e), 0, 0.6, -0.35)
  for (const x of [-2.2, 2.2]) koy(sahne, new BoxGeometry(0.07, 0.92, 1.4), mat(0x15534e), x, 0.46, 0)

  // Üç kişi
  const govde = new LatheGeometry(
    new SplineCurve([[0, 0.42], [0.36, 0.42], [0.4, 0.6], [0.41, 0.85], [0.385, 1.06], [0.31, 1.22], [0.19, 1.31], [0.1, 1.345], [0.085, 1.42], [0, 1.42]]
      .map(([x, y]) => new Vector2(x, y))).getPoints(48), 56)
  const kafa = new SphereGeometry(0.225, 40, 32)
  const koyu = mat(0x0a2928, 0.6)
  const kisiler: { g: Group; bas: Group }[] = []
  const kisi = (x: number, boy: number, renk: number) => {
    const g = new Group()
    g.position.set(x, 0, -1.42)
    g.scale.setScalar(boy)
    const b = koy(g, govde, mat(renk))
    b.scale.z = 0.72
    const bas = new Group()
    bas.position.y = 1.4
    const k = koy(bas, kafa, mat(0xeaf0ee), 0, 0.2, 0)
    k.scale.set(0.92, 1.08, 0.96)
    g.add(bas)
    sahne.add(g)
    kisiler.push({ g, bas })
    return { g, bas }
  }
  const sol = kisi(-1.5, 0.97, 0xd5e0dd)
  const orta = kisi(0, 1.04, 0xe4ebe9)
  const sag = kisi(1.5, 1, 0xd5e0dd)
  // Solda topuz, ortada gözlük, sağda kravat
  koy(sol.bas, new SphereGeometry(0.11, 24, 20), mat(0x0f4341), 0, 0.47, -0.1)
  const sac = koy(sol.bas, new SphereGeometry(0.24, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.46), mat(0x0f4341), 0, 0.205, -0.012)
  sac.scale.set(0.93, 1.09, 0.98)
  sac.rotation.x = -0.5
  for (const x of [-0.085, 0.085]) koy(orta.bas, new TorusGeometry(0.066, 0.011, 12, 36), koyu, x, 0.23, 0.215, false)
  koy(orta.bas, new BoxGeometry(0.05, 0.011, 0.011), koyu, 0, 0.24, 0.222, false)
  const kravat = koy(sag.g, new CylinderGeometry(0.022, 0.05, 0.36, 4), koyu, 0, 1.06, 0.285)
  kravat.rotation.set(-0.16, Math.PI / 4, 0)

  // İsimlikler
  for (const x of [-1.5, 0, 1.5]) {
    const n = koy(sahne, new CylinderGeometry(0.075, 0.075, 0.42, 3), mat(0xe4ebe9, 0.6), x, 1.037, -0.52)
    n.rotation.set(0, 0, Math.PI / 2)
    n.rotation.order = 'YXZ'
  }

  // Senin sandalyen
  const sari = mat(0xf2a91c, 0.55)
  const sandalye = new Group()
  sandalye.position.set(0, 0, 1.75)
  koy(sandalye, new RoundedBoxGeometry(0.92, 0.09, 0.84, 5, 0.04), sari, 0, 0.62, 0)
  const sirt = koy(sandalye, new RoundedBoxGeometry(0.92, 0.6, 0.08, 5, 0.04), sari, 0, 1.12, 0.44)
  sirt.rotation.x = 0.1
  for (const [x, z] of [[-0.38, -0.34], [0.38, -0.34], [-0.38, 0.36], [0.38, 0.36]])
    koy(sandalye, new CylinderGeometry(0.026, 0.02, 0.6, 12), sari, x, 0.3, z)
  for (const x of [-0.3, 0.3]) koy(sandalye, new CylinderGeometry(0.022, 0.022, 0.3, 12), sari, x, 0.76, 0.41)
  sahne.add(sandalye)

  // Duvar saati: kaydırdıkça işler
  const saat = new Group()
  saat.position.set(2.9, 3.05, -3.33)
  const kadran = koy(saat, new CylinderGeometry(0.42, 0.42, 0.06, 56), mat(0xe4ebe9))
  kadran.rotation.x = Math.PI / 2
  const ibre = (en: number, boy: number) => {
    const g = new Group()
    koy(g, new BoxGeometry(en, boy, 0.012), koyu, 0, boy / 2 - 0.03, 0.045, false)
    saat.add(g)
    return g
  }
  const akrep = ibre(0.034, 0.23)
  const yelkovan = ibre(0.022, 0.34)
  sahne.add(saat)

  // Lamba
  const lamba = new Group()
  lamba.position.set(0, 3.7, -0.1)
  koy(lamba, new CylinderGeometry(0.008, 0.008, 5, 6), koyu, 0, 2.6, 0, false)
  const sapka = koy(lamba, new LatheGeometry([[0.05, 0.3], [0.1, 0.28], [0.34, 0.12], [0.56, 0], [0.54, 0], [0.32, 0.1], [0.05, 0.25]].map(([x, y]) => new Vector2(x, y)), 56), new MeshBasicMaterial({ color: 0xe39c17 }), 0, 0, 0, false)
  ;(sapka.material as MeshBasicMaterial).side = 2
  const ampul = koy(lamba, new SphereGeometry(0.12, 24, 16), new MeshBasicMaterial({ color: 0xfff1cf }), 0, 0.06, 0, false)
  ampul.receiveShadow = false
  sahne.add(lamba)

  const isik = new SpotLight(0xfff2dd, 44, 14, 0.98, 0.8, 1.9)
  isik.position.set(0, 4.5, 0.2)
  isik.target.position.set(0, 0.9, -0.15)
  isik.castShadow = true
  isik.shadow.mapSize.set(1024, 1024)
  isik.shadow.radius = 6
  isik.shadow.bias = -0.0006
  sahne.add(isik, isik.target)
  sahne.add(new HemisphereLight(0xbfe0da, 0x1a4a47, 1.9))
  const dolgu = new DirectionalLight(0xcfe9e4, 0.9)
  dolgu.position.set(-5, 5, 7)
  sahne.add(dolgu)

  // Soru kartı: üst yüz soru, alt yüz cevap
  const kenar = mat(0xdfe7e5)
  const kartG = new BoxGeometry(1.5, 0.014, 0.95)
  const yuz = (t: CanvasTexture) => new MeshStandardMaterial({ map: t, roughness: 0.9 })
  const kart = koy(sahne, kartG, [
    kenar, kenar,
    yuz(yaziDokusu(1500, 950, '#FBFCFB', icerik.soru, 148)),
    yuz(yaziDokusu(1500, 950, '#F5B32E', icerik.cevap, 92)),
    kenar, kenar,
  ])

  // Dosyalar
  const n = Math.max(icerik.dosyalar.length, 1)
  const dosyaEn = Math.min(0.86, 4.5 / n - 0.08)
  const dosyalar = icerik.dosyalar.map((d, i) => {
    const g = new Group()
    const m = mat(d.renk, 0.85)
    const ust = new MeshStandardMaterial({ map: yaziDokusu(700, 900, d.renk, d.ad, d.ad.length > 11 ? 88 : 112), roughness: 0.85 })
    koy(g, new BoxGeometry(dosyaEn, 0.03, 1.1), [m, m, ust, m, m, m])
    koy(g, new BoxGeometry(dosyaEn * 0.42, 0.024, 0.1), m, -dosyaEn * 0.29, 0, -0.59)
    sahne.add(g)
    return { g, x: (i - (n - 1) / 2) * (dosyaEn + 0.1), i }
  })

  let hedef = 0, simdi = -1, fareX = 0, fareY = 0, gx = 0, gy = 0
  let acik = false, cizim = 0, son = 0
  const konum = new Vector3(), bakis = new Vector3()

  function yerlestir(p: number) {
    const dar = kamera.aspect < 1.15
    const ks = dar ? KAMERA.dar : KAMERA.genis
    let i = 0
    while (i < ks.length - 2 && p > ks[i + 1].p) i++
    const a = ks[i], b = ks[i + 1], t = gec(p, a.p, b.p)
    konum.set(lerp(a.k[0], b.k[0], t), lerp(a.k[1], b.k[1], t), lerp(a.k[2], b.k[2], t))
    bakis.set(lerp(a.b[0], b.b[0], t), lerp(a.b[1], b.b[1], t), lerp(a.b[2], b.b[2], t))
    kamera.position.copy(konum).add(new Vector3(gx * 0.22, gy * 0.1, 0))
    kamera.fov = lerp(a.f, b.f, t)
    kamera.updateProjectionMatrix()
    kamera.lookAt(bakis)

    // Masaya otururken sandalye altına girer
    sandalye.position.z = lerp(1.75, 2.6, gec(p, 0.08, 0.3))
    sandalye.position.y = lerp(0, -1.6, gec(p, 0.16, 0.3))

    // Kart ortadaki kişiden sana kayar, sonra döner, sonra çekilir
    const kay = gec(p, 0.3, 0.5), cevir = gec(p, 0.6, 0.7), cek = gec(p, 0.76, 0.88)
    kart.position.set(lerp(0, 0, kay) - cek * 4.4, 1.014 + (1 - kay) * 0.03 + Math.sin(cevir * Math.PI) * 0.62, lerp(-0.1, 0.36, kay))
    kart.rotation.set(-cevir * Math.PI, (1 - kay) * 0.5 - cek * 0.4, 0)
    kart.scale.setScalar(lerp(0.55, 1, kay))

    // Kişiler soruyu sorarken öne eğilir
    const egil = gec(p, 0.24, 0.4) * (1 - gec(p, 0.78, 0.95))
    orta.g.rotation.x = egil * 0.13
    orta.bas.rotation.x = egil * 0.16 + Math.sin(gec(p, 0.68, 0.8) * Math.PI * 2) * 0.12
    sol.g.rotation.x = egil * 0.05; sag.g.rotation.x = egil * 0.07
    sol.bas.rotation.set(egil * 0.12, 0.25, -0.1 * egil); sag.bas.rotation.set(egil * 0.1, -0.25, 0.09 * egil)

    // Dosyalar sırayla masaya gelir
    for (const d of dosyalar) {
      const g = gec(p, 0.78 + d.i * 0.022, 0.92 + d.i * 0.016)
      d.g.position.set(d.x + (1 - g) * 6, 1.02 + d.i * 0.001, 0.18 + (d.i % 2 ? 0.035 : -0.02))
      d.g.rotation.y = (1 - g) * -0.9 + (d.i - (n - 1) / 2) * -0.018
      d.g.visible = g > 0.001
    }
    lamba.position.y = lerp(3.7, 9, gec(p, 0.5, 0.6))
    lamba.visible = p < 0.6 && !dar
    yelkovan.rotation.z = -p * Math.PI * 3 + 0.6
    akrep.rotation.z = -p * Math.PI * 0.25 - 1.9
  }

  function kare(z: number) {
    cizim = 0
    const dt = Math.min((z - son) / 1000, 0.05) || 0.016
    son = z
    const e = 1 - Math.exp(-dt * 9)
    simdi = simdi < 0 ? hedef : simdi + (hedef - simdi) * e
    gx += (fareX - gx) * e * 0.5
    gy += (fareY - gy) * e * 0.5
    yerlestir(simdi)
    cizer.render(sahne, kamera)
    if (Math.abs(hedef - simdi) > 0.0002 || Math.abs(fareX - gx) > 0.004 || Math.abs(fareY - gy) > 0.004) iste()
  }
  function iste() { if (acik && !cizim) cizim = requestAnimationFrame(kare) }

  function boyutla() {
    const w = tuval.clientWidth, h = tuval.clientHeight
    if (!w || !h) return
    cizer.setPixelRatio(Math.min(window.devicePixelRatio, w < 700 ? 2 : 1.75))
    cizer.setSize(w, h, false)
    kamera.aspect = w / h
    iste()
  }
  boyutla()

  return {
    ayarla(p) { hedef = clamp(p, 0, 1); iste() },
    bak(x, y) { fareX = x; fareY = y; iste() },
    boyutla,
    calistir(a) { acik = a; if (a) iste(); else if (cizim) { cancelAnimationFrame(cizim); cizim = 0 } },
    kapat() {
      acik = false
      cancelAnimationFrame(cizim)
      sahne.traverse(o => {
        const m = o as Mesh
        if (!m.isMesh) return
        m.geometry.dispose()
        for (const x of Array.isArray(m.material) ? m.material : [m.material]) {
          ;(x as MeshStandardMaterial).map?.dispose()
          x.dispose()
        }
      })
      cizer.dispose()
    },
  }
}
