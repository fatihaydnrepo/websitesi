// Ana sayfadaki "güvenlik açıkları" kutusunun verisini üretir: public/security.json
// Kaynaklar: CISA KEV (saldırıda kullanılan açıklar) ve resmî CVE listesi (yeni yayımlanan açıklar).
// Kaynağa ulaşılamazsa yayındaki son dosya kullanılır; derleme hiçbir durumda bu yüzden durmaz.
import { writeFile } from 'node:fs/promises';

const RAW = 'https://raw.githubusercontent.com';
const KEV = `${RAW}/cisagov/kev-data/develop/known_exploited_vulnerabilities.json`;
const CVE = `${RAW}/CVEProject/cvelistV5/main/cves`;
const OUT = new URL('../public/security.json', import.meta.url);
const DAY = 864e5;
const MAX = 5;
const MAX_EXPLOITED = 3;
const MIN_SCORE = 9;

// Günde 1000'e yakın CVE çıkıyor; yalnız yaygın kullanılan ürünler gösterilir ("üretici ürün" metninde aranır).
// Linux çekirdeği bilerek yok: puanları toplu üretiliyor. Saldırıda kullanılırsa zaten CISA listesinden gelir.
const KNOWN = [
  /^(microsoft|apple|cisco|fortinet|palo alto|citrix|netscaler|vmware|broadcom|ivanti|sonicwall|juniper|f5|sap|oracle|atlassian|veeam|proxmox|red hat|suse|canonical|mozilla|adobe|gitlab|github|hashicorp|grafana|elastic|mongodb|redis|postgresql|docker|kubernetes|jenkins|drupal|openssl|openbsd|zabbix|cloudflare|check point|splunk|sophos|openvpn)\b/i,
  /^google (chrome|android)\b/i,
  /^wordpress (wordpress|core)\b/i,
  /^apache (http server|tomcat|kafka|struts|airflow|activemq|solr|cassandra|spark|log4j|superset|zookeeper|hadoop)\b/i,
  /\b(nginx|node\.?js|containerd|runc|argo ?cd|helm|istio|envoy|traefik|harbor|rancher|cilium|etcd|keycloak|kyverno|prometheus|rabbitmq|haproxy|openssh|ingress-nginx|gpu operator|container toolkit)\b/i,
];

// Zafiyet türü (CWE) -> sayfadaki kısa açıklamanın anahtarı; metinler src/i18n/security.ts içinde.
const KINDS = {
  command: [77, 78, 88],
  code: [94, 95, 96, 434, 470, 502, 917, 1336],
  sql: [89],
  login: [287, 288, 290, 294, 306, 307, 798, 1188, 1392],
  permission: [250, 266, 269, 284, 285, 639, 732, 862, 863],
  files: [22, 23, 24, 35, 36, 73],
  memory: [119, 120, 121, 122, 125, 190, 415, 416, 787, 843],
  ssrf: [918],
  script: [79],
};

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(90_000) });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

const recordUrl = (id) => {
  const [, year, num] = id.split('-');
  return `${CVE}/${year}/${num.slice(0, -3)}xxx/${id}.json`;
};

function score(record) {
  const { cna, adp = [] } = record.containers;
  for (const source of [cna, ...adp]) {
    const metrics = source.metrics ?? [];
    for (const key of ['cvssV3_1', 'cvssV4_0', 'cvssV3_0']) {
      const found = metrics.find((m) => m[key]?.baseScore);
      if (found) return found[key].baseScore;
    }
  }
  return null;
}

function kind(cwes) {
  for (const cwe of cwes) {
    const num = Number(String(cwe).replace('CWE-', ''));
    const hit = Object.entries(KINDS).find(([, list]) => list.includes(num));
    if (hit) return hit[0];
  }
  return 'other';
}

const cwesOf = (record) =>
  [record.containers.cna, ...(record.containers.adp ?? [])]
    .flatMap((c) => c.problemTypes ?? [])
    .flatMap((p) => p.descriptions ?? [])
    .map((d) => d.cweId)
    .filter(Boolean);

function productName(vendor = '', product = '') {
  const v = vendor.replace(/ (Software Foundation|Server Solutions GmbH|Corporation|Systems|Inc\.?)$/i, '').trim();
  // Sürüm ve parantezli ek bilgi satırı uzatıyor, ayrıntı zaten bağlantıda.
  const p = product.replace(/\s*\(.*?\)/g, '').replace(/\s+v?\d+(\.\d+)+.*$/, '').trim();
  return p.toLowerCase().startsWith(v.toLowerCase()) ? p : `${v} ${p}`;
}

async function exploited(now) {
  const { vulnerabilities } = await getJson(KEV);
  const recent = vulnerabilities
    .filter((v) => now - Date.parse(v.dateAdded) < 3 * DAY)
    .sort((a, b) => b.dateAdded.localeCompare(a.dateAdded));
  return Promise.all(
    recent.map(async (v) => ({
      id: v.cveID,
      vendor: v.vendorProject.toLowerCase(),
      product: productName(v.vendorProject, v.product),
      kind: kind(v.cwes ?? []),
      score: await getJson(recordUrl(v.cveID)).then(score, () => null),
      date: v.dateAdded,
      exploited: true,
    })),
  );
}

async function published(now) {
  const log = await getJson(`${CVE}/deltaLog.json`);
  const ids = new Set(
    log.filter((e) => now - Date.parse(e.fetchTime) < 2 * DAY).flatMap((e) => (e.new ?? []).map((n) => n.cveId)),
  );
  const queue = [...ids];
  const records = [];
  await Promise.all(
    Array.from({ length: 24 }, async () => {
      for (let id = queue.pop(); id; id = queue.pop()) {
        const record = await getJson(recordUrl(id)).catch(() => null);
        if (record) records.push(record);
      }
    }),
  );
  if (records.length < ids.size * 0.8) throw new Error(`CVE kayıtları eksik: ${records.length}/${ids.size}`);

  return records
    .filter((r) => r.cveMetadata.state === 'PUBLISHED' && now - Date.parse(r.cveMetadata.datePublished) < 2 * DAY)
    .map((r) => {
      const affected = r.containers.cna.affected?.[0] ?? {};
      return {
        id: r.cveMetadata.cveId,
        vendor: (affected.vendor ?? '').toLowerCase(),
        product: productName(affected.vendor, affected.product),
        kind: kind(cwesOf(r)),
        score: score(r),
        date: r.cveMetadata.datePublished.slice(0, 10),
        exploited: false,
      };
    })
    .filter((v) => v.score >= MIN_SCORE && KNOWN.some((re) => re.test(v.product)))
    .sort((a, b) => b.date.localeCompare(a.date) || b.score - a.score || a.id.localeCompare(b.id));
}

/** Tek üretici listeyi doldurmasın: üretici başına tek satır */
function onePerVendor(items) {
  const seen = new Set();
  return items.filter((v) => !seen.has(v.vendor) && seen.add(v.vendor));
}

async function collect() {
  const now = Date.now();
  const [kev, fresh] = await Promise.all([exploited(now), published(now)]);
  const top = onePerVendor(kev).slice(0, MAX_EXPLOITED);
  const items = onePerVendor([...top, ...fresh]).slice(0, MAX).map(({ vendor, ...item }) => item);
  return { updated: new Date(now).toISOString(), items };
}

try {
  const data = await collect();
  await writeFile(OUT, JSON.stringify(data, null, 2));
  console.log(`security: ${data.items.length} kayıt`);
} catch (err) {
  console.warn(`security: kaynak okunamadı (${err.message}), yayındaki son liste deneniyor`);
  try {
    const live = await getJson(`${process.env.SITE_URL ?? 'https://fatihayd.in'}/security.json`);
    if (!Array.isArray(live.items)) throw new Error('beklenmeyen biçim');
    await writeFile(OUT, JSON.stringify(live, null, 2));
  } catch (e) {
    console.warn(`security: son liste de alınamadı (${e.message}), kutu gizli kalır`);
  }
}
