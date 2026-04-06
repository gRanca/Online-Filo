import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const HGS_GECIS_NOKTALARI = [
  "Osmangazi Köprüsü", "Yavuz Sultan Selim Köprüsü", "FSM Köprüsü",
  "Avrasya Tüneli", "15 Temmuz Şehitler Köprüsü", "Bolu Dağı Tüneli",
  "İzmir-Çeşme Otoyolu", "Ankara-İstanbul Otoyolu", "Gebze-Orhangazi-İzmir Otoyolu",
  "Kuzey Marmara Otoyolu", "İstanbul-Bursa Otoyolu", "Mersin-Adana Otoyolu",
];

const ISTANBUL_LOCATIONS = [
  { enlem: 41.0082, boylam: 28.9784, adres: "Sultanahmet, Fatih" },
  { enlem: 41.0370, boylam: 28.9850, adres: "Taksim, Beyoğlu" },
  { enlem: 41.0136, boylam: 29.0199, adres: "Kadıköy Merkez" },
  { enlem: 41.0811, boylam: 29.0086, adres: "Levent, Beşiktaş" },
  { enlem: 40.9907, boylam: 29.0230, adres: "Kartal, İstanbul" },
  { enlem: 41.1046, boylam: 29.0250, adres: "Maslak, Sarıyer" },
  { enlem: 41.0053, boylam: 28.8972, adres: "Bakırköy, İstanbul" },
  { enlem: 41.0500, boylam: 29.0090, adres: "Beşiktaş Merkez" },
  { enlem: 40.9628, boylam: 29.0917, adres: "Pendik, İstanbul" },
  { enlem: 41.0255, boylam: 28.9743, adres: "Şişli, İstanbul" },
  { enlem: 41.0689, boylam: 28.8093, adres: "Küçükçekmece, İstanbul" },
  { enlem: 40.8810, boylam: 29.2660, adres: "Gebze, Kocaeli" },
  { enlem: 41.0430, boylam: 29.0090, adres: "Nişantaşı, Şişli" },
  { enlem: 40.9780, boylam: 29.0560, adres: "Ataşehir, İstanbul" },
  { enlem: 41.0190, boylam: 28.9400, adres: "Zeytinburnu, İstanbul" },
  { enlem: 41.0600, boylam: 28.9870, adres: "Mecidiyeköy, Şişli" },
  { enlem: 40.9950, boylam: 28.8530, adres: "Avcılar, İstanbul" },
  { enlem: 41.0710, boylam: 29.0550, adres: "Beykoz, İstanbul" },
  { enlem: 41.0200, boylam: 29.1200, adres: "Çekmeköy, İstanbul" },
  { enlem: 40.9100, boylam: 29.1800, adres: "Tuzla, İstanbul" },
];

async function main() {
  // Delete existing HGS and location data
  await prisma.hgsCeza.deleteMany();
  await prisma.vehicleLocation.deleteMany();
  console.log("Cleared existing HGS and location data.");

  // Get ALL vehicles
  const vehicles = await prisma.vehicle.findMany({ select: { id: true, plaka: true } });
  if (vehicles.length === 0) {
    console.log("No vehicles found, skipping seed.");
    return;
  }

  console.log(`Found ${vehicles.length} vehicles, seeding data for all...`);

  // Seed HGS for every vehicle (1-4 records each)
  console.log("Seeding HGS fines...");
  let hgsCount = 0;
  for (const vehicle of vehicles) {
    const numRecords = 1 + Math.floor(Math.random() * 4); // 1-4 HGS records per vehicle
    for (let j = 0; j < numRecords; j++) {
      const daysAgo = Math.floor(Math.random() * 120);
      const gecisTarihi = new Date();
      gecisTarihi.setDate(gecisTarihi.getDate() - daysAgo);
      const tutar = [7.5, 12.0, 15.0, 18.5, 22.0, 35.0][Math.floor(Math.random() * 6)];
      const hasCeza = Math.random() > 0.6;
      const isPaid = Math.random() > 0.4; // 40% unpaid

      await prisma.hgsCeza.create({
        data: {
          vehicleId: vehicle.id,
          gecisNoktasi: HGS_GECIS_NOKTALARI[Math.floor(Math.random() * HGS_GECIS_NOKTALARI.length)],
          gecisTarihi,
          tutar,
          cezaTutari: hasCeza ? tutar * 0.5 : 0,
          durum: isPaid ? "odendi" : "odenmemis",
          odemeTarihi: isPaid ? new Date() : null,
          notes: hasCeza ? "Yetersiz bakiye nedeniyle ceza uygulandı" : null,
        },
      });
      hgsCount++;
    }
  }
  console.log(`  Created ${hgsCount} HGS records for ${vehicles.length} vehicles`);

  // Seed locations for every vehicle (2-5 history records each)
  console.log("Seeding vehicle locations...");
  let locCount = 0;
  for (const vehicle of vehicles) {
    const numRecords = 2 + Math.floor(Math.random() * 4); // 2-5 location records per vehicle
    for (let j = 0; j < numRecords; j++) {
      const loc = ISTANBUL_LOCATIONS[Math.floor(Math.random() * ISTANBUL_LOCATIONS.length)];
      const minsAgo = j * (10 + Math.floor(Math.random() * 60));
      const kayitZamani = new Date();
      kayitZamani.setMinutes(kayitZamani.getMinutes() - minsAgo);

      await prisma.vehicleLocation.create({
        data: {
          vehicleId: vehicle.id,
          enlem: loc.enlem + (Math.random() - 0.5) * 0.01,
          boylam: loc.boylam + (Math.random() - 0.5) * 0.01,
          hiz: j === 0 ? Math.floor(Math.random() * 80) : Math.floor(Math.random() * 120),
          yon: Math.floor(Math.random() * 360),
          adres: loc.adres,
          motor: j === 0 ? Math.random() > 0.3 : Math.random() > 0.5,
          kayitZamani,
        },
      });
      locCount++;
    }
  }
  console.log(`  Created ${locCount} location records for ${vehicles.length} vehicles`);

  const odenmemisCount = await prisma.hgsCeza.count({ where: { durum: "odenmemis" } });
  const locVehicles = await prisma.vehicleLocation.groupBy({ by: ["vehicleId"], _count: true });
  console.log(`\nSummary:`);
  console.log(`  Total HGS records: ${hgsCount}`);
  console.log(`  Unpaid HGS fines: ${odenmemisCount}`);
  console.log(`  Vehicles with location: ${locVehicles.length}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
