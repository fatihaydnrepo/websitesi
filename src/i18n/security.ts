import type { Lang } from './ui';

export const security = {
  en: {
    title: "Today's security alerts",
    intro: 'Important software vulnerabilities from the last few days. This list updates by itself every day.',
    exploited: 'Used in attacks',
    score: 'Score',
    more: 'Show more',
    sources: 'Sources:',
    updated: 'Updated:',
    kinds: {
      command: 'Attackers may run commands on the system.',
      code: 'Attackers may run their own code.',
      sql: 'SQL injection. Attackers may read or change data.',
      login: 'Attackers may get in without a valid login.',
      permission: 'Attackers may do things they have no permission for.',
      files: 'Attackers may reach files they should not see.',
      memory: 'A memory error. It may crash the software or let attackers run code.',
      ssrf: 'Attackers may make the server send requests for them.',
      script: "Attackers may run scripts in a user's browser.",
      other: 'Open the link for details.',
    },
  },
  tr: {
    title: 'Günün güvenlik açıkları',
    intro: 'Son günlerde açıklanan önemli yazılım zafiyetleri. Liste her gün kendiliğinden yenilenir.',
    exploited: 'Saldırılarda kullanılıyor',
    score: 'Puan',
    more: 'Devamını göster',
    sources: 'Kaynaklar:',
    updated: 'Güncelleme:',
    kinds: {
      command: 'Saldırgan sistemde komut çalıştırabilir.',
      code: 'Saldırgan kendi kodunu çalıştırabilir.',
      sql: 'SQL injection. Saldırgan verileri okuyabilir veya değiştirebilir.',
      login: 'Saldırgan geçerli bir giriş yapmadan içeri girebilir.',
      permission: 'Saldırgan yetkisi olmayan işlemleri yapabilir.',
      files: 'Saldırgan görmemesi gereken dosyalara ulaşabilir.',
      memory: 'Bellek hatası. Yazılımı çökertebilir veya kod çalıştırmaya yol açabilir.',
      ssrf: 'Saldırgan sunucuya kendi adına istek attırabilir.',
      script: 'Saldırgan kullanıcının tarayıcısında kod çalıştırabilir.',
      other: 'Ayrıntı için bağlantıyı aç.',
    },
  },
} as const satisfies Record<Lang, unknown>;

/** scripts/security.mjs çıktısındaki tek kayıt */
export interface Alert {
  id: string;
  product: string;
  kind: keyof (typeof security)['en']['kinds'];
  score: number | null;
  date: string;
  exploited: boolean;
}
