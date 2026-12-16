/**
 * Données de DÉMONSTRATION (jamais en production) : chauffeurs autour de Niamey,
 * 14 jours de courses, chauffeurs en ligne sur la carte. Pour les présentations.
 *   npm run seed:demo            → charge la démo
 *   npm run seed:demo -- --clear → retire la démo (chauffeurs hors ligne, courses supprimées)
 */
import Redis from 'ioredis';
import dataSource from './data-source';
import { seedShopsDemo } from './seed-shops-demo';
import { Driver, DriverStatus, PaymentMethod, PaymentStatus, Ride, RideStatus, Tenant, User, UserRole } from './entities';

const FIRST = ['Moussa', 'Aïchatou', 'Issoufou', 'Mariama', 'Abdoulaye', 'Hadiza', 'Ibrahim', 'Zeinabou', 'Souley', 'Rakia', 'Hamidou', 'Fati', 'Boubacar', 'Haoua', 'Amadou'];
const PLACES: [string, number, number][] = [
  ['Plateau', 13.5200, 2.1050], ['Yantala', 13.5300, 2.0900], ['Koira Kano', 13.5550, 2.1150], ['Lazaret', 13.5450, 2.0800],
  ['Grand Marché', 13.5150, 2.1200], ['Petit Marché', 13.5110, 2.1140], ['Gamkalley', 13.5050, 2.1350], ['Banifandou', 13.5350, 2.1300],
  ['Aéroport Diori Hamani', 13.4815, 2.1836], ['Harobanda', 13.4980, 2.1120], ['Talladjé', 13.5000, 2.1550], ['Dar Es Salam', 13.5350, 2.1500],
];
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];

async function main() {
  if (process.env.NODE_ENV === 'production') throw new Error('Interdit en production');
  const ds = await dataSource.initialize();
  const redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379');
  const tenant = await ds.getRepository(Tenant).findOneByOrFail({ slug: 'sondaa-ne' });
  const users = ds.getRepository(User);
  const drivers = ds.getRepository(Driver);
  const rides = ds.getRepository(Ride);

  if (process.argv.includes('--clear')) {
    console.log(`Démo : ${await seedShopsDemo(ds, tenant, true)} commerces de démonstration retirés.`);
    const demo = await users.find({ where: { tenantId: tenant.id, lastName: 'Démo' } });
    for (const u of demo) {
      const d = await drivers.findOneBy({ userId: u.id });
      if (d) {
        for (const c of d.vehicleClassCodes) await redis.zrem(`geo:${tenant.id}:${c}`, d.id);
        await redis.del(`drv:${d.id}`);
        await redis.srem(`online:${tenant.id}`, d.id);
        await redis.srem(`busy:${tenant.id}`, d.id);
        await drivers.update({ id: d.id }, { online: false });
      }
    }
    const res = await ds.query(`delete from rides where "shareToken" like 'demo-%'`);
    console.log(`Démo retirée : ${demo.length} comptes mis hors ligne, ${res[1] ?? 0} courses supprimées.`);
    await redis.quit();
    await ds.destroy();
    return;
  }

  const created: Driver[] = [];
  for (let i = 0; i < 24; i++) {
    const phone = `+2279000${String(i).padStart(4, '0')}`;
    let u = await users.findOneBy({ tenantId: tenant.id, phone });
    if (!u) u = await users.save(users.create({ tenantId: tenant.id, phone, role: UserRole.DRIVER, firstName: pick(FIRST), lastName: 'Démo', rating: rnd(4.5, 5) }));
    let d = await drivers.findOneBy({ userId: u.id });
    if (!d) {
      d = await drivers.save(drivers.create({
        userId: u.id, tenantId: tenant.id, status: DriverStatus.APPROVED, online: true,
        vehicleClassCodes: i % 3 === 0 ? ['moto'] : ['eco', 'confort'], vehicleMake: i % 3 === 0 ? 'Jakarta' : 'Toyota',
        vehicleModel: i % 3 === 0 ? 'Moto' : 'Corolla', vehiclePlate: `AA-${1000 + i}-MD`, vehicleColor: 'Gris',
      }));
    }
    created.push(d);
    // en ligne sur la carte (positions autour du centre de Niamey)
    const [lat, lng] = [13.5116 + rnd(-0.04, 0.04), 2.1254 + rnd(-0.05, 0.05)];
    for (const c of d.vehicleClassCodes) await redis.geoadd(`geo:${tenant.id}:${c}`, lng, lat, d.id);
    await redis.hset(`drv:${d.id}`, { tenantId: tenant.id, classes: d.vehicleClassCodes.join(','), lat, lng, ts: Date.now() + 365 * 86400_000 });
    // présent dans l'ensemble des chauffeurs en ligne (tableau de bord, carte, répartition)
    await redis.sadd(`online:${tenant.id}`, d.id);
    if (i % 4 === 0) await redis.sadd(`busy:${tenant.id}`, d.id);
  }

  const passenger = (await users.findOneBy({ tenantId: tenant.id, role: UserRole.PASSENGER }))
    ?? (await users.save(users.create({ tenantId: tenant.id, phone: '+22790000000', firstName: 'Client', lastName: 'Démo' })));
  const city = (await ds.query(`select id from cities where "tenantId"=$1 limit 1`, [tenant.id]))[0].id;

  // courses sur 14 jours, croissance progressive + pics aux heures de pointe
  const batch: Ride[] = [];
  for (let day = 13; day >= 0; day--) {
    const count = Math.round(18 + (13 - day) * 4.5 + rnd(-5, 8));
    for (let k = 0; k < count; k++) {
      const [pa, plat, plng] = pick(PLACES);
      let [da, dlat, dlng] = pick(PLACES);
      if (da === pa) [da, dlat, dlng] = PLACES[(PLACES.findIndex((x) => x[0] === pa) + 3) % PLACES.length];
      const hour = pick([7, 8, 8, 9, 12, 13, 17, 18, 18, 19, 20, 22]);
      const at = new Date(Date.now() - day * 86400_000);
      at.setHours(hour, Math.floor(rnd(0, 59)));
      if (at > new Date()) at.setTime(Date.now() - rnd(1, 120) * 60_000);
      const moto = Math.random() < 0.4;
      const fare = Math.round((moto ? rnd(600, 1800) : rnd(1500, 5200)) / 50) * 50;
      const done = Math.random() < 0.86;
      const d = pick(created);
      batch.push(rides.create({
        tenantId: tenant.id, cityId: city, passengerId: passenger.id, driverId: d.id, vehicleClassCode: moto ? 'moto' : 'eco',
        status: done ? RideStatus.COMPLETED : pick([RideStatus.CANCELLED_BY_PASSENGER, RideStatus.NO_DRIVER]),
        serviceType: moto || Math.random() < 0.12 ? 'delivery' : 'ride', pricingMode: Math.random() < 0.3 ? 'offer' : 'fixed',
        pickupLat: plat, pickupLng: plng, pickupAddress: pa, dropoffLat: dlat, dropoffLng: dlng, dropoffAddress: da,
        estimatedDistanceM: Math.round(rnd(1500, 9000)), estimatedDurationS: Math.round(rnd(400, 1800)), estimatedFare: fare,
        finalFare: done ? fare : null as any, commission: done ? Math.round(fare * 0.15) : null as any, driverEarning: done ? Math.round(fare * 0.85) : null as any,
        currency: 'XOF', paymentMethod: pick([PaymentMethod.AIRTEL_MONEY, PaymentMethod.AIRTEL_MONEY, PaymentMethod.ZAMANI_CASH, PaymentMethod.MOOV_MONEY, PaymentMethod.MYNITA, PaymentMethod.AMANATA, PaymentMethod.WAVE]),
        paymentStatus: done ? PaymentStatus.SUCCEEDED : PaymentStatus.CANCELLED, startPin: '0000', shareToken: `demo-${day}-${k}-${Math.random().toString(36).slice(2, 10)}`,
        createdAt: at, completedAt: done ? new Date(at.getTime() + 20 * 60_000) : null as any, passengerRating: done ? pick([4, 5, 5, 5]) : null as any,
      }));
    }
  }
  await rides.save(batch, { chunk: 100 });
  console.log(`Démo : ${await seedShopsDemo(ds, tenant)} restaurants et boutiques de démonstration ajoutés.`);
  console.log(`Démo : ${created.length} chauffeurs en ligne, ${batch.length} courses sur 14 jours.`);
  await redis.quit();
  await ds.destroy();
}
main().catch((e) => { console.error(e); process.exit(1); });
