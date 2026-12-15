/* Réglages réels du Niger (sans fixture « espèces ») :
 * - la moto ne transporte que des colis, jamais de passager (kabou-kabou interdits à Niamey),
 *   et ne part pas vers une zone où elle est interdite (Dosso) ;
 * - tous les portefeuilles mobiles du Niger, aucune course en espèces ;
 * - colis contre paiement réglé par le DESTINATAIRE par mobile money (lien signé reçu par SMS),
 *   remise bloquée tant que ce n'est pas payé, commerçant crédité une seule fois, reprise si annulé ;
 * - USSD et SMS : taxi ou colis, choix du mobile money ;
 * - code de connexion : WhatsApp si configuré, sinon SMS.
 */
const fs = require('fs');
const { io } = require('socket.io-client');
const API = process.env.API_URL || 'http://localhost:3000';
const TENANT = process.env.SMOKE_TENANT || 'sondaa-ne';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@sondaa.local';
let n = 0;
const ok = (c, m) => { if (!c) { console.error('✗ ' + m); process.exit(1); } n++; console.log('✓ ' + m); };
const H = (t) => ({ 'X-Tenant': TENANT, ...(t && { Authorization: `Bearer ${t}` }) });
async function call(method, p, body, token, raw) {
  const r = await fetch(`${API}${raw ? '' : '/api/v1'}${p}`, { method, headers: { 'Content-Type': 'application/json', ...H(token) }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  if (!r.ok) throw Object.assign(new Error(`${method} ${p} → ${r.status} ${t}`), { status: r.status, body: t });
  try { return JSON.parse(t); } catch { return t; }
}
const fails = async (f) => { try { await f(); return null; } catch (e) { return e; } };
const code = (e) => { try { return JSON.parse(e.body).code; } catch { return undefined; } };
const login = async (phone, app) => { await call('POST', '/auth/otp/request', { phone, app }); return call('POST', '/auth/otp/verify', { phone, code: '123456', app }); };
const sock = (token) => new Promise((r) => { const s = io(`${API}/rt`, { auth: { token }, transports: ['websocket'] }); s.on('connect', () => r(s)); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ussd = (text, phone) => fetch(`${API}/api/v1/ussd/${TENANT}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: 'ne', phoneNumber: phone, text }) }).then((r) => r.text());
const lastSms = (re) => {
  const all = [...fs.readFileSync(process.env.API_LOG || '/tmp/api.log', 'utf8').matchAll(re)];
  return all.length ? all[all.length - 1] : null;
};

(async () => {
  const sfx = String(Date.now()).slice(-5);
  const local = (head) => `${head}${sfx}`;
  const admin = (await call('POST', '/auth/admin/login', { email: ADMIN_EMAIL, password: 'ChangezMoi2026!' })).accessToken;
  const tenant = (await call('GET', '/admin/tenants', null, admin)).find((t) => t.slug === TENANT);
  if (TENANT === 'sondaa-ne') {
    // apps installées sous les anciens noms (HanyaGo, Sonda) : les anciens identifiants mènent toujours à la marque Sondaa
    for (const old of ['hanyago-ne', 'sonda-ne']) {
      const former = await call('GET', `/public/tenants/${old}/config`);
      ok(former.name === tenant.name && former.branding?.appName === 'Sondaa', `ancien identifiant « ${old} » : même marque, nommée Sondaa`);
    }
  }
  const on = tenant.paymentProviders.filter((p) => p.enabled).map((p) => p.method);

  // ================================================================ paiements
  ok(!on.includes('cash'), 'Niger : aucune course en espèces par défaut');
  const wanted = ['airtel_money', 'moov_money', 'zamani_cash', 'mynita', 'amanata', 'wave'];
  ok(wanted.every((m) => on.includes(m)), `Niger : ${wanted.length} portefeuilles mobiles activés (${on.join(', ')})`);
  const listed = tenant.paymentProviders.map((p) => p.method);
  ok(['coris_money', 'alizza'].every((m) => listed.includes(m) && !on.includes(m)), 'Coris Money et Al Izza prêts, activés par l’équipe une fois les codes marchands saisis');

  const pax = await login(local('910'), 'passenger');
  const landmarks = await call('GET', '/landmarks', null, pax.accessToken);
  const [L0, L1, L2] = landmarks;
  const trip = { pickupLat: L0.lat, pickupLng: L0.lng, dropoffLat: L1.lat, dropoffLng: L1.lng };

  // ================================================================ la moto livre, ne transporte pas
  const qRide = await call('POST', '/rides/quote', { ...trip }, pax.accessToken);
  const rideCodes = qRide.quotes.map((q) => q.vehicleClassCode);
  ok(!rideCodes.includes('moto') && rideCodes.includes('eco'), `course : pas de moto-taxi, voitures proposées (${rideCodes.join(', ')})`);
  const qDel = await call('POST', '/rides/quote', { ...trip, serviceType: 'delivery' }, pax.accessToken);
  const delCodes = qDel.quotes.map((q) => q.vehicleClassCode);
  ok(delCodes.includes('moto'), `colis : la moto est proposée (${delCodes.join(', ')})`);
  let e = await fails(() => call('POST', '/rides', { ...trip, vehicleClassCode: 'moto', paymentMethod: 'mynita' }, pax.accessToken));
  ok(e && e.status === 400, 'course de passager à moto refusée');
  const qDosso = await call('POST', '/rides/quote', { pickupLat: L0.lat, pickupLng: L0.lng, dropoffLat: 13.049, dropoffLng: 3.194, serviceType: 'delivery' }, pax.accessToken);
  const dossoCodes = qDosso.quotes.map((q) => q.vehicleClassCode);
  ok(!dossoCodes.includes('moto') && dossoCodes.length > 0, `colis vers Dosso (motos interdites) : pas de moto (${dossoCodes.join(', ')})`);

  e = await fails(() => call('POST', '/rides', { ...trip, vehicleClassCode: 'eco', paymentMethod: 'cash' }, pax.accessToken));
  ok(e && e.status === 400, 'course payée en espèces refusée');

  // ================================================================ USSD et SMS
  const uPhone = local('920');
  let r = await ussd('', uPhone);
  ok(r.startsWith('CON') && r.includes('Commander un taxi') && !r.includes('moto'), 'USSD : « Commander un taxi », plus de moto-taxi');
  r = await ussd('1*1*2', uPhone);
  ok(r.startsWith('CON') && r.includes('Payer avec') && r.includes('MyNita') && r.includes('Amanata') && !r.includes('Espèces'), 'USSD : choix du mobile money (MyNita, Amanata…), pas d’espèces');
  const methods = r.split('\n').slice(1);
  const nita = methods.findIndex((l) => l.includes('MyNita')) + 1;
  r = await ussd(`1*1*2*${nita}`, uPhone);
  ok(r.startsWith('CON') && r.includes('→') && r.includes('km'), 'USSD : récapitulatif après le choix du paiement');
  r = await ussd(`1*1*2*${nita}*1`, uPhone);
  ok(r.startsWith('END') && /\d{4}/.test(r), 'USSD : taxi commandé, payé par MyNita');
  r = await ussd('4', uPhone);
  ok(r.startsWith('END'), 'USSD : annulation');
  r = await ussd('1*1*2*99', uPhone);
  ok(r.startsWith('END'), 'USSD : moyen de paiement inexistant refusé');
  r = await ussd('2*1*2', uPhone);
  ok(r.startsWith('CON') && r.includes('destinataire'), 'USSD : colis, numéro du destinataire demandé');
  r = await ussd(`2*1*2*${local('980')}`, uPhone);
  ok(r.startsWith('CON') && r.includes('Payer avec'), 'USSD : colis, puis choix du mobile money');

  const smsIn = (text, from) => call('POST', `/sms/inbound/${TENANT}`, { from, text });
  const sPhone = local('930');
  r = await smsIn(`MOTO ${L1.name} > ${L2.name}`, sPhone);
  ok(r.motoParcelsOnly && !r.rideId, 'SMS : « MOTO … » → la moto livre les colis, TAXI ou COLIS proposés');
  r = await smsIn(`TAXI ${L1.name} > ${L2.name} AMANA`, sPhone);
  ok(r.ok && r.rideId, 'SMS : « TAXI départ > arrivée AMANA » crée la course');
  const smsReply = lastSms(/Paiement : ([^.]+)\./g);
  ok(smsReply && smsReply[1] === 'Amanata', 'SMS : la confirmation indique le paiement par Amanata');
  await smsIn('ANNULER', sPhone);
  r = await smsIn(`TAXI ${L1.name} > ${L2.name} ESPECES`, sPhone);
  ok(!r.ok && r.method === 'especes', 'SMS : espèces refusées, portefeuilles disponibles rappelés');

  // ================================================================ colis payé par le destinataire
  const d = await login(local('940'), 'driver');
  await call('PATCH', '/driver/me', { firstName: 'Issa', vehicleClassCodes: ['moto'], vehicleMake: 'Haojue', vehicleModel: 'HJ125', vehiclePlate: `NE-${sfx}`, licenseNumber: `NE-${sfx}`, licenseCategory: 'A' }, d.accessToken);
  await call('POST', `/admin/drivers/${d.driver.id}/status`, { status: 'approved' }, admin);
  const ds = await sock(d.accessToken);
  await call('POST', '/driver/online', { lat: L0.lat + 0.001, lng: L0.lng }, d.accessToken);
  const shop = await login(local('950'), 'passenger');
  const recipient = local('960');
  const mk = () => call('POST', '/rides', { ...trip, serviceType: 'delivery', vehicleClassCode: 'moto', paymentMethod: 'airtel_money', codAmount: 20000, recipientName: 'Zeinabou', recipientPhone: recipient, packageDescription: 'Bazin brodé' }, shop.accessToken);
  const ride = await mk();
  const view = await call('GET', `/rides/${ride.id}`, null, shop.accessToken);
  await call('POST', `/rides/${ride.id}/accept`, null, d.accessToken);
  await sleep(300);
  const link = lastSms(new RegExp(`/c/(${ride.id})\\?r=([0-9a-f]+)`, 'g'));
  ok(link, 'SMS au destinataire : lien de paiement mobile money du colis');
  const key = link[2];
  const smsLine = lastSms(/(Payez 20000 XOF par mobile money avant la remise)/g);
  ok(smsLine, 'SMS au destinataire : « Payez 20000 XOF par mobile money avant la remise »');

  let page = await call('GET', `/c/${ride.id}?r=${'0'.repeat(24)}`, null, null, true);
  ok(page.includes('pas valide'), 'page de paiement : fausse clé refusée');
  page = await call('GET', `/c/${ride.id}?r=${key}`, null, null, true);
  ok(page.includes('Bazin brodé') && page.includes('20') && page.includes('MyNita') && !page.includes('Espèces'), 'page de paiement : montant, article et portefeuilles mobiles');
  e = await fails(() => call('GET', `/public/cod/${ride.id}?r=abc`));
  ok(e && e.status === 403, 'API publique : clé invalide refusée (403)');
  let info = await call('GET', `/public/cod/${ride.id}?r=${key}`);
  ok(info.amount === 20000 && !info.paid && info.open && !info.methods.some((m) => m.method === 'cash'), 'API publique : 20000 à payer, colis non payé, pas d’espèces');
  e = await fails(() => call('POST', `/public/cod/${ride.id}/pay?r=${key}`, { method: 'cash' }));
  ok(e && e.status === 400, 'paiement du colis en espèces refusé');

  await call('POST', `/rides/${ride.id}/arrived`, null, d.accessToken);
  await call('POST', `/rides/${ride.id}/start`, { pin: view.startPin }, d.accessToken);
  ds.emit('driver:location', { lat: L1.lat, lng: L1.lng });
  await sleep(300);
  e = await fails(() => call('POST', `/rides/${ride.id}/complete`, { deliveryCode: view.deliveryCode }, d.accessToken));
  ok(e && code(e) === 'COD_UNPAID', 'remise bloquée tant que le destinataire n’a pas payé (COD_UNPAID)');
  e = await fails(() => call('POST', `/rides/${ride.id}/collect-cash`, null, d.accessToken));
  ok(e && e.status >= 400, 'le livreur ne peut pas basculer la course en espèces');

  r = await call('POST', `/rides/${ride.id}/cod-link`, null, d.accessToken);
  ok(r.sent, 'le livreur renvoie le lien de paiement au destinataire');
  e = await fails(() => call('POST', `/rides/${ride.id}/cod-link`, null, d.accessToken));
  ok(e && code(e) === 'COD_WAIT', 'renvoi limité à un par minute');

  const before = (await call('GET', '/me/merchant', null, shop.accessToken)).balance;
  const w0 = (await call('GET', '/driver/wallet', null, d.accessToken)).balance;
  const pay = await call('POST', `/public/cod/${ride.id}/pay?r=${key}`, { method: 'mynita' });
  ok(pay.reference && ['pending', 'processing'].includes(pay.status), `demande MyNita envoyée au destinataire (${pay.reference})`);
  await sleep(10500); // au-delà du verrou anti double-clic : c'est la demande en attente qui bloque
  e = await fails(() => call('POST', `/public/cod/${ride.id}/pay?r=${key}`, { method: 'airtel_money' }));
  ok(e && code(e) === 'COD_PENDING', 'une demande attend déjà la validation : pas de seconde demande (pas de double paiement)');
  await fetch(`${API}/api/v1/payments/mock/${pay.reference}/confirm`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  await sleep(400);
  info = await call('GET', `/public/cod/${ride.id}?r=${key}`);
  ok(info.paid, 'paiement confirmé : colis marqué payé');
  ok((await call('GET', '/me/merchant', null, shop.accessToken)).balance === before, 'séquestre : rien n’est versé au commerçant avant la remise du colis');
  e = await fails(() => call('POST', `/public/cod/${ride.id}/pay?r=${key}`, { method: 'mynita' }));
  ok(e && code(e) === 'COD_PAID', 'colis déjà payé : nouvelle demande refusée');
  page = await call('GET', `/c/${ride.id}?r=${key}`, null, null, true);
  ok(page.includes('est payé'), 'page de paiement : « Ce colis est payé »');

  const shopSock = await sock(shop.accessToken);
  const fareReq = new Promise((res) => shopSock.on('payment:required', (x) => x.rideId === ride.id && res(x)));
  const done = await call('POST', `/rides/${ride.id}/complete`, { deliveryCode: view.deliveryCode }, d.accessToken);
  ok(done.status === 'completed', 'colis payé : remise autorisée');
  const w1 = (await call('GET', '/driver/wallet', null, d.accessToken)).balance;
  ok(w1 > w0 - 20000, `portefeuille du livreur non débité des 20000 du colis (${w0} → ${w1})`);
  const after = (await call('GET', '/me/merchant', null, shop.accessToken)).balance;
  ok(after > before && after < before + 20000, `remise : commerçant crédité du montant moins les frais (${before} → ${after})`);
  await call('POST', `/rides/${ride.id}/complete`, { deliveryCode: view.deliveryCode }, d.accessToken).catch(() => undefined);
  ok((await call('GET', '/me/merchant', null, shop.accessToken)).balance === after, 'second appui sur « terminer » : pas de second crédit');

  // la course elle-même, payée par l'expéditeur en mobile money : refus, puis relance avec un autre portefeuille
  const fr = await fareReq;
  await fetch(`${API}/api/v1/payments/mock/${fr.reference}/confirm`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ success: false }) });
  await sleep(300);
  const late = await (await fetch(`${API}/api/v1/payments/mock/${fr.reference}/confirm`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).json();
  ok(late.status === 'failed', 'demande refusée par l’opérateur : un succès tardif simulé ne la réactive pas');
  e = await fails(() => call('POST', `/rides/${ride.id}/collect-cash`, null, d.accessToken));
  ok(e && code(e) === 'CASH_DISABLED', 'paiement refusé : pas de repli en espèces au Niger');
  const retry = await call('POST', `/rides/${ride.id}/pay`, { method: 'amanata' }, shop.accessToken);
  ok(retry.reference && retry.reference !== fr.reference, 'paiement refusé : relancé par l’expéditeur avec Amanata');
  await fetch(`${API}/api/v1/payments/mock/${retry.reference}/confirm`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  await sleep(300);
  ok((await call('GET', `/rides/${ride.id}`, null, shop.accessToken)).paymentStatus === 'succeeded', 'course réglée après la relance : le livreur est payé');
  e = await fails(() => call('POST', `/rides/${ride.id}/pay`, {}, shop.accessToken));
  ok(e && code(e) === 'NOTHING_TO_PAY', 'course déjà réglée : plus rien à relancer');
  shopSock.close();

  // annulé après paiement : rien n'a été versé, l'équipe rembourse
  await sleep(1100);
  const r2 = await mk();
  await call('POST', `/rides/${r2.id}/accept`, null, d.accessToken);
  await sleep(300);
  const k2 = lastSms(new RegExp(`/c/(${r2.id})\\?r=([0-9a-f]+)`, 'g'))[2];
  const p3 = await call('POST', `/public/cod/${r2.id}/pay?r=${k2}`, { method: 'amanata' });
  await fetch(`${API}/api/v1/payments/mock/${p3.reference}/confirm`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  await sleep(400);
  ok((await call('GET', `/public/cod/${r2.id}?r=${k2}`)).paid, 'second colis payé');
  await call('POST', `/rides/${r2.id}/cancel`, { reason: 'Client absent' }, shop.accessToken);
  await sleep(500);
  ok((await call('GET', '/me/merchant', null, shop.accessToken)).balance === after, 'colis annulé après paiement : rien versé au commerçant (remboursement du destinataire signalé)');

  // paiement confirmé APRÈS l'annulation : ni colis marqué payé, ni crédit
  await sleep(1100);
  const r3 = await mk();
  await call('POST', `/rides/${r3.id}/accept`, null, d.accessToken);
  await sleep(300);
  const k3 = lastSms(new RegExp(`/c/(${r3.id})\\?r=([0-9a-f]+)`, 'g'))[2];
  const p4 = await call('POST', `/public/cod/${r3.id}/pay?r=${k3}`, { method: 'mynita' });
  await call('POST', `/rides/${r3.id}/cancel`, { reason: 'Erreur de commande' }, shop.accessToken);
  await fetch(`${API}/api/v1/payments/mock/${p4.reference}/confirm`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  await sleep(400);
  ok(!(await call('GET', `/public/cod/${r3.id}?r=${k3}`)).paid && (await call('GET', '/me/merchant', null, shop.accessToken)).balance === after, 'paiement arrivé après l’annulation : rien crédité, remboursement signalé à l’équipe');

  // ================================================================ code de connexion
  const otp = await call('POST', '/auth/otp/request', { phone: local('970'), app: 'passenger', channel: 'whatsapp' });
  ok(otp.channel === 'sms', 'code de connexion demandé par WhatsApp : SMS quand WhatsApp n’est pas configuré');

  ds.close();
  console.log(`\n${n} vérifications Niger réussies`);
  process.exit(0);
})().catch((e) => { console.error('✗', e.message); process.exit(1); });
