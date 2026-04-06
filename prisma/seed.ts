import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const BRANDS = [
  { marka: "Toyota", models: ["Corolla", "Yaris", "C-HR", "RAV4", "Camry"] },
  { marka: "Renault", models: ["Clio", "Megane", "Taliant", "Captur", "Kadjar"] },
  { marka: "Volkswagen", models: ["Golf", "Polo", "Passat", "T-Roc", "Tiguan"] },
  { marka: "Fiat", models: ["Egea", "500", "Panda", "Tipo", "Doblo"] },
  { marka: "Hyundai", models: ["i20", "i10", "Tucson", "Bayon", "Kona"] },
  { marka: "Ford", models: ["Focus", "Fiesta", "Puma", "Kuga", "Transit"] },
  { marka: "BMW", models: ["316i", "320i", "520d", "X1", "X3"] },
  { marka: "Mercedes", models: ["A180", "C200", "E220d", "GLA", "CLA"] },
];

const COLORS = ["Beyaz", "Siyah", "Gri", "Mavi", "Kırmızı", "Gümüş"];
const FUELS = ["Benzin", "Dizel", "Hibrit", "LPG"];
const TRANSMISSIONS = ["Manuel", "Otomatik"];
const CITIES = ["İstanbul", "Ankara", "İzmir", "Antalya", "Bursa"];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generatePlate(): string {
  const il = String(randomInt(1, 81)).padStart(2, "0");
  const letters = "ABCDEFGHJKLMNPRSTUVYZ";
  const l1 = letters[randomInt(0, letters.length - 1)];
  const l2 = letters[randomInt(0, letters.length - 1)];
  const l3 = letters[randomInt(0, letters.length - 1)];
  const num = String(randomInt(1, 9999)).padStart(4, "0");
  return `${il}${l1}${l2}${l3}${num}`;
}

async function main() {
  console.log("Seed başlıyor...");

  // Admin user
  const hash = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@filo.com" },
    update: {},
    create: {
      email: "admin@filo.com",
      name: "Admin Kullanıcı",
      passwordHash: hash,
      role: "admin",
    },
  });

  // Manager
  const mgrHash = await bcrypt.hash("manager123", 10);
  await prisma.user.upsert({
    where: { email: "yonetici@filo.com" },
    update: {},
    create: {
      email: "yonetici@filo.com",
      name: "Ahmet Yılmaz",
      passwordHash: mgrHash,
      role: "manager",
    },
  });

  // Operator
  const opHash = await bcrypt.hash("operator123", 10);
  await prisma.user.upsert({
    where: { email: "operator@filo.com" },
    update: {},
    create: {
      email: "operator@filo.com",
      name: "Mehmet Demir",
      passwordHash: opHash,
      role: "operator",
    },
  });

  // Generate 50 sample vehicles
  const plates = new Set<string>();
  const vehicleData = [];
  for (let i = 0; i < 50; i++) {
    let plate: string;
    do {
      plate = generatePlate();
    } while (plates.has(plate));
    plates.add(plate);

    const brand = randomItem(BRANDS);
    const year = randomInt(2019, 2026);

    vehicleData.push({
      plaka: plate,
      marka: brand.marka,
      model: randomItem(brand.models),
      modelYili: year,
      yakitTipi: randomItem(FUELS),
      vitesTipi: randomItem(TRANSMISSIONS),
      renk: randomItem(COLORS),
      km: randomInt(5000, 150000),
      durum: "musait",
      gunlukFiyat: randomInt(500, 3000),
      sigortaBitis: new Date(2026, randomInt(0, 11), randomInt(1, 28)),
      muayeneBitis: new Date(2026, randomInt(0, 11), randomInt(1, 28)),
    });
  }

  const createdVehicles = [];
  for (const v of vehicleData) {
    createdVehicles.push(await prisma.vehicle.create({ data: v }));
  }

  // Generate 20 sample customers (bireysel)
  const firstNames = ["Ali", "Veli", "Ayşe", "Fatma", "Mehmet", "Ahmet", "Zeynep", "Hasan", "Hüseyin", "Elif"];
  const lastNames = ["Yılmaz", "Kaya", "Demir", "Çelik", "Şahin", "Yıldız", "Öztürk", "Aydın", "Arslan", "Koç"];

  const createdCustomers = [];
  for (let i = 0; i < 20; i++) {
    const firstName = randomItem(firstNames);
    const lastName = randomItem(lastNames);
    const tc = String(randomInt(10000000000, 99999999999));

    createdCustomers.push(
      await prisma.customer.create({
        data: {
          tip: "bireysel",
          ad: firstName,
          soyad: lastName,
          tcKimlik: tc,
          telefon: `05${randomInt(30, 59)}${String(randomInt(1000000, 9999999))}`,
          email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@email.com`,
          il: randomItem(CITIES),
          ehliyetNo: String(randomInt(100000, 999999)),
        },
      })
    );
  }

  // 5 corporate customers
  const companies = ["ABC Lojistik", "XYZ Turizm", "Delta İnşaat", "Mega Holding", "Star Otomotiv"];
  for (let i = 0; i < 5; i++) {
    createdCustomers.push(
      await prisma.customer.create({
        data: {
          tip: "kurumsal",
          firmaAdi: companies[i],
          vergiNo: String(randomInt(1000000000, 9999999999)),
          vergiDairesi: `${randomItem(CITIES)} Vergi Dairesi`,
          yetkiliAd: `${randomItem(firstNames)} ${randomItem(lastNames)}`,
          telefon: `0212${String(randomInt(1000000, 9999999))}`,
          email: `info@${companies[i].toLowerCase().replace(/\s/g, "")}.com`,
          il: randomItem(CITIES),
        },
      })
    );
  }

  // --- Aktif Sözleşmeler (15 adet) ---
  // İlk 15 aracı farklı müşterilere kirala
  let sozlesmeCounter = 1;
  const now = new Date();

  for (let i = 0; i < 15; i++) {
    const vehicle = createdVehicles[i];
    const customer = createdCustomers[i % createdCustomers.length];
    const baslangic = new Date(now.getFullYear(), now.getMonth(), now.getDate() - randomInt(5, 45));
    const gun = randomInt(15, 90);
    const bitis = new Date(baslangic.getTime() + gun * 86400000);
    const gunlukFiyat = vehicle.gunlukFiyat;
    const toplamTutar = gunlukFiyat * gun;
    const sozlesmeNo = `FLO-${now.getFullYear()}-${String(sozlesmeCounter++).padStart(5, "0")}`;

    const contract = await prisma.contract.create({
      data: {
        sozlesmeNo,
        vehicleId: vehicle.id,
        customerId: customer.id,
        tip: randomItem(["gunluk", "aylik", "uzun_donem"]),
        baslangicTarihi: baslangic,
        bitisTarihi: bitis,
        teslimKm: vehicle.km,
        gunlukFiyat,
        toplamTutar,
        depozito: randomInt(1, 5) * 1000,
        durum: "aktif",
      },
    });

    // Araç durumunu kirada yap
    await prisma.vehicle.update({
      where: { id: vehicle.id },
      data: { durum: "kirada" },
    });

    // Cari hesap: borç kaydı
    await prisma.cariHesap.create({
      data: {
        customerId: customer.id,
        tip: "borc",
        tutar: toplamTutar,
        tarih: baslangic,
        aciklama: `${sozlesmeNo} - Kiralama bedeli`,
        referansId: contract.id,
        referansTip: "sozlesme",
      },
    });

    // Bazı müşteriler kısmi ödeme yapmış olsun
    if (i % 2 === 0) {
      const odemeTutar = Math.round(toplamTutar * 0.5);
      await prisma.payment.create({
        data: {
          contractId: contract.id,
          customerId: customer.id,
          tip: "kira",
          tutar: odemeTutar,
          odemeYontemi: randomItem(["nakit", "havale", "kredi_karti"]),
          odemeTarihi: new Date(baslangic.getTime() + 86400000),
          aciklama: `${sozlesmeNo} - Ön ödeme`,
        },
      });
      await prisma.cariHesap.create({
        data: {
          customerId: customer.id,
          tip: "alacak",
          tutar: odemeTutar,
          tarih: new Date(baslangic.getTime() + 86400000),
          aciklama: `${sozlesmeNo} - Ödeme`,
          referansId: contract.id,
          referansTip: "odeme",
        },
      });
    }
  }

  // --- Tamamlanmış Sözleşmeler (10 adet) ---
  // 15-24 arası araçlara geçmiş sözleşme
  for (let i = 15; i < 25; i++) {
    const vehicle = createdVehicles[i];
    const customer = createdCustomers[(i + 5) % createdCustomers.length];
    const baslangic = new Date(now.getFullYear(), now.getMonth() - randomInt(2, 6), randomInt(1, 28));
    const gun = randomInt(10, 60);
    const bitis = new Date(baslangic.getTime() + gun * 86400000);
    const iadeTarihi = new Date(bitis.getTime() + randomInt(0, 2) * 86400000);
    const gunlukFiyat = vehicle.gunlukFiyat;
    const toplamTutar = gunlukFiyat * gun;
    const iadeKm = vehicle.km + randomInt(500, 5000);
    const sozlesmeNo = `FLO-${now.getFullYear()}-${String(sozlesmeCounter++).padStart(5, "0")}`;

    const contract = await prisma.contract.create({
      data: {
        sozlesmeNo,
        vehicleId: vehicle.id,
        customerId: customer.id,
        tip: randomItem(["gunluk", "aylik"]),
        baslangicTarihi: baslangic,
        bitisTarihi: bitis,
        teslimKm: vehicle.km,
        iadeKm,
        iadeTarihi,
        gunlukFiyat,
        toplamTutar,
        depozito: randomInt(1, 5) * 1000,
        durum: "tamamlandi",
      },
    });

    // Km güncelle
    await prisma.vehicle.update({
      where: { id: vehicle.id },
      data: { km: iadeKm },
    });

    // Tam ödeme + cari hesap
    await prisma.cariHesap.create({
      data: {
        customerId: customer.id,
        tip: "borc",
        tutar: toplamTutar,
        tarih: baslangic,
        aciklama: `${sozlesmeNo} - Kiralama bedeli`,
        referansId: contract.id,
        referansTip: "sozlesme",
      },
    });
    await prisma.payment.create({
      data: {
        contractId: contract.id,
        customerId: customer.id,
        tip: "kira",
        tutar: toplamTutar,
        odemeYontemi: randomItem(["nakit", "havale", "kredi_karti"]),
        odemeTarihi: iadeTarihi,
        aciklama: `${sozlesmeNo} - Tam ödeme`,
      },
    });
    await prisma.cariHesap.create({
      data: {
        customerId: customer.id,
        tip: "alacak",
        tutar: toplamTutar,
        tarih: iadeTarihi,
        aciklama: `${sozlesmeNo} - Ödeme`,
        referansId: contract.id,
        referansTip: "odeme",
      },
    });
  }

  // --- Kurumsal müşterilere çoklu araç kirala (2-3 araç) ---
  // Mega Holding (index 23) => 2 ek araç, Star Otomotiv (index 24) => 2 ek araç
  const kurumsal = [
    { custIdx: 23, vehicleIdxs: [25, 26] },
    { custIdx: 24, vehicleIdxs: [27, 28] },
  ];
  for (const k of kurumsal) {
    const customer = createdCustomers[k.custIdx];
    for (const vi of k.vehicleIdxs) {
      const vehicle = createdVehicles[vi];
      const baslangic = new Date(now.getFullYear(), now.getMonth(), now.getDate() - randomInt(10, 30));
      const gun = randomInt(30, 180);
      const bitis = new Date(baslangic.getTime() + gun * 86400000);
      const gunlukFiyat = vehicle.gunlukFiyat;
      const toplamTutar = gunlukFiyat * gun;
      const sozlesmeNo = `FLO-${now.getFullYear()}-${String(sozlesmeCounter++).padStart(5, "0")}`;

      await prisma.contract.create({
        data: {
          sozlesmeNo,
          vehicleId: vehicle.id,
          customerId: customer.id,
          tip: "uzun_donem",
          baslangicTarihi: baslangic,
          bitisTarihi: bitis,
          teslimKm: vehicle.km,
          gunlukFiyat,
          toplamTutar,
          depozito: 5000,
          durum: "aktif",
        },
      });

      await prisma.vehicle.update({
        where: { id: vehicle.id },
        data: { durum: "kirada" },
      });

      await prisma.cariHesap.create({
        data: {
          customerId: customer.id,
          tip: "borc",
          tutar: toplamTutar,
          tarih: baslangic,
          aciklama: `${sozlesmeNo} - Kiralama bedeli`,
        },
      });
    }
  }

  // --- Bakımdaki araçlar (2 adet) ---
  for (let i = 29; i < 31; i++) {
    const vehicle = createdVehicles[i];
    await prisma.vehicle.update({
      where: { id: vehicle.id },
      data: { durum: "bakimda" },
    });
    await prisma.maintenance.create({
      data: {
        vehicleId: vehicle.id,
        tip: randomItem(["periyodik", "mekanik", "lastik"]),
        aciklama: randomItem(["Yağ ve filtre değişimi", "Fren balata değişimi", "Kış lastiği takılması"]),
        baslangic: new Date(now.getFullYear(), now.getMonth(), now.getDate() - randomInt(1, 3)),
        km: vehicle.km,
        maliyet: randomInt(500, 5000),
        servis: randomItem(["Oto Doktor Servis", "Bosch Car Service", "Yetkili Servis"]),
        durum: "devam",
      },
    });
  }

  // --- Gider kayıtları (çeşitli) ---
  const giderKategorileri = ["yakit", "sigorta", "bakim", "vergi", "otopark", "ceza"];
  for (let i = 0; i < 20; i++) {
    await prisma.expense.create({
      data: {
        vehicleId: createdVehicles[randomInt(0, 30)].id,
        kategori: randomItem(giderKategorileri),
        tutar: randomInt(200, 8000),
        tarih: new Date(now.getFullYear(), now.getMonth() - randomInt(0, 5), randomInt(1, 28)),
        aciklama: randomItem(["Akaryakıt alımı", "Zorunlu trafik sigortası", "Periyodik bakım", "MTV ödemesi", "Otopark ücreti", "Trafik cezası"]),
      },
    });
  }

  // --- Hasar kayıtları ---
  for (let i = 0; i < 5; i++) {
    await prisma.damage.create({
      data: {
        vehicleId: createdVehicles[randomInt(0, 20)].id,
        tarih: new Date(now.getFullYear(), now.getMonth() - randomInt(0, 3), randomInt(1, 28)),
        aciklama: randomItem(["Ön tampon çizik", "Sağ kapı göçük", "Arka cam çatlak", "Sol ayna kırık", "Ön cam taşlama"]),
        konum: randomItem(["Ön tampon", "Sağ kapı", "Arka cam", "Sol ayna", "Ön cam"]),
        siddet: randomItem(["hafif", "orta", "agir"]),
        maliyet: randomInt(500, 15000),
        durum: randomItem(["acik", "onariliyor", "tamamlandi"]),
      },
    });
  }

  // --- SMS Şablonları ---
  const smsTemplates = [
    { ad: "İade Hatırlatma", kategori: "iade", icerik: "Sayın {musteriAd}, {plaka} plakalı aracınızın iade tarihi {bitisTarihi}. Lütfen zamanında iade ediniz. Online Filo" },
    { ad: "İade Gecikme", kategori: "iade", icerik: "Sayın {musteriAd}, {plaka} plakalı aracın iade tarihi geçmiştir. Gecikme bedeli uygulanmaktadır. Bilgi için: 0212 XXX XX XX" },
    { ad: "Ödeme Hatırlatma", kategori: "odeme", icerik: "Sayın {musteriAd}, {sozlesmeNo} nolu sözleşmenize ait {tutar} tutarındaki ödemenizin vadesi yaklaşmaktadır. Online Filo" },
    { ad: "Ödeme Onayı", kategori: "odeme", icerik: "Sayın {musteriAd}, {tutar} tutarındaki ödemeniz alınmıştır. Teşekkür ederiz. Online Filo" },
    { ad: "Kiralama Onayı", kategori: "genel", icerik: "Sayın {musteriAd}, {plaka} plakalı aracınız teslime hazırdır. Sözleşme No: {sozlesmeNo}. İyi yolculuklar! Online Filo" },
    { ad: "Bakım Bildirimi", kategori: "bakim", icerik: "Sayın {musteriAd}, {plaka} plakalı aracınızın periyodik bakım zamanı gelmiştir. Randevu için bizi arayınız. Online Filo" },
    { ad: "Lastik Değişim Bildirimi", kategori: "mevsim", icerik: "Sayın {musteriAd}, mevsim değişimi nedeniyle {plaka} plakalı aracınızın lastik değişimi gerekmektedir. Online Filo" },
    { ad: "Sigorta Bitiş", kategori: "sigorta", icerik: "Sayın {musteriAd}, {plaka} plakalı aracınızın sigortası {tarih} tarihinde sona erecektir. Online Filo" },
    { ad: "Muayene Hatırlatma", kategori: "sigorta", icerik: "Sayın {musteriAd}, {plaka} plakalı aracınızın muayene tarihi {tarih} tarihinde dolacaktır. Online Filo" },
    { ad: "Trafik Cezası Bildirimi", kategori: "ceza", icerik: "Sayın {musteriAd}, {plaka} plakalı araç ile {tarih} tarihinde trafik cezası kesilmiştir. Tutar: {tutar}. Online Filo" },
  ];

  for (const t of smsTemplates) {
    await prisma.smsTemplate.create({ data: t });
  }

  // --- SMS Otomatik Kuralları ---
  const allTemplates = await prisma.smsTemplate.findMany();
  const findTemplate = (ad: string) => allTemplates.find((t) => t.ad === ad)!;

  const autoRules = [
    { ad: "İade 3 gün önce hatırlatma", tetikleyici: "iade_oncesi", gunOnce: 3, templateId: findTemplate("İade Hatırlatma").id },
    { ad: "Sigorta 15 gün önce uyarı", tetikleyici: "sigorta_bitis", gunOnce: 15, templateId: findTemplate("Sigorta Bitiş").id },
    { ad: "Muayene 15 gün önce uyarı", tetikleyici: "muayene_bitis", gunOnce: 15, templateId: findTemplate("Muayene Hatırlatma").id },
    { ad: "Mevsim değişimi lastik bildirimi", tetikleyici: "mevsim_degisimi", gunOnce: 7, templateId: findTemplate("Lastik Değişim Bildirimi").id },
  ];

  for (const r of autoRules) {
    await prisma.smsAutoRule.create({ data: r });
  }

  console.log("Seed tamamlandı!");
  console.log("- 3 kullanıcı oluşturuldu");
  console.log("- 50 araç oluşturuldu");
  console.log("- 25 müşteri oluşturuldu (20 bireysel, 5 kurumsal)");
  console.log("- 15 aktif sözleşme (araç-müşteri bağlantılı)");
  console.log("- 10 tamamlanmış sözleşme");
  console.log("- 4 kurumsal çoklu araç kiralaması");
  console.log("- 2 bakımdaki araç");
  console.log("- 20 gider kaydı, 5 hasar kaydı");
  console.log("- Cari hesap ve ödeme kayıtları");
  console.log("\nGiriş bilgileri:");
  console.log("  Admin: admin@filo.com / admin123");
  console.log("  Yönetici: yonetici@filo.com / manager123");
  console.log("  Operatör: operator@filo.com / operator123");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
