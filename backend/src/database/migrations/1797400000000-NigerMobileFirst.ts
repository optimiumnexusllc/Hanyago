import { MigrationInterface, QueryRunner } from 'typeorm';

interface MethodConf {
  method: string;
  provider: string;
  fallbackProvider?: string;
  enabled: boolean;
  label?: string;
  sortOrder?: number;
}

const ENUM_TYPES = ['drivers_payoutmethod_enum', 'payments_method_enum', 'rides_paymentmethod_enum'] as const;
const NEW_METHODS = ['mynita', 'amanata', 'coris_money', 'alizza'] as const;

/** Portefeuilles du Niger ajoutés s'ils manquent : moyen, fournisseur principal, secours, libellé */
const NIGER_WALLETS: readonly (readonly [string, string, string | undefined, string])[] = [
  ['mynita', 'moneroo', 'merchant_code', 'MyNita'],
  ['amanata', 'moneroo', 'merchant_code', 'Amanata'],
  ['coris_money', 'merchant_code', undefined, 'Coris Money'],
  ['alizza', 'merchant_code', undefined, 'Al Izza'],
];

/** Liste de la marque : portefeuilles manquants ajoutés, Wave proposé, espèces désactivées */
// non exportée : TypeORM prend chaque export d'un fichier de migration pour une migration
function nigerMethods(current: readonly MethodConf[]): MethodConf[] {
  const added = NIGER_WALLETS.filter(([method]) => !current.some((p) => p.method === method)).map(
    ([method, provider, fallbackProvider, label], i): MethodConf => ({
      method,
      provider,
      ...(fallbackProvider && { fallbackProvider }),
      // code marchand seul (Coris Money, Al Izza) : activé par l'équipe une fois les numéros saisis
      enabled: provider !== 'merchant_code',
      label,
      sortOrder: current.length + i,
    }),
  );
  return [...current, ...added].map((p) => {
    if (p.method === 'cash') return { ...p, enabled: false };
    if (p.method === 'wave' && !p.enabled) return { ...p, enabled: true, fallbackProvider: p.fallbackProvider ?? 'merchant_code' };
    return p;
  });
}

/**
 * Niger, mobile d'abord :
 *  - nouveaux portefeuilles agréés BCEAO : MyNita, Amanata, Coris Money, Al Izza ;
 *  - moto réservée à la livraison de colis, tricycle aux marchandises (transport de passagers
 *    interdit à Niamey pour ces deux engins) ;
 *  - marques du Niger : tous les portefeuilles proposés, espèces désactivées par défaut
 *    (réactivables dans « Moyens de paiement » du back-office).
 */
export class NigerMobileFirst1797400000000 implements MigrationInterface {
  name = 'NigerMobileFirst1797400000000';

  public async up(q: QueryRunner): Promise<void> {
    // Postgres 12+ accepte ADD VALUE dans une transaction (image Docker : Postgres 16) ; les
    // requêtes s'enchaînent une à une sur la même connexion
    const enumValues = ENUM_TYPES.flatMap((t) => NEW_METHODS.map((v) => `ALTER TYPE "public"."${t}" ADD VALUE IF NOT EXISTS '${v}'`));
    await enumValues.reduce<Promise<unknown>>((prev, sql) => prev.then(() => q.query(sql)), Promise.resolve());

    const niger = (await q.query(`SELECT id, "paymentProviders" FROM tenants WHERE "countryCode" = 'NE'`)) as { id: string; paymentProviders: MethodConf[] | null }[];
    await niger.reduce<Promise<unknown>>(
      (prev, t) =>
        prev
          .then(() =>
            q.query(
              `UPDATE vehicle_classes SET services = array_remove(services, 'ride'),
                 description = CASE code WHEN 'moto' THEN 'Livraison de colis à moto' ELSE description END
               WHERE "tenantId" = $1 AND code IN ('moto', 'tricycle')`,
              [t.id],
            ),
          )
          .then(() => q.query(`UPDATE tenants SET "paymentProviders" = $2::jsonb WHERE id = $1`, [t.id, JSON.stringify(nigerMethods(t.paymentProviders ?? []))])),
      Promise.resolve(),
    );
  }

  public async down(q: QueryRunner): Promise<void> {
    // les valeurs d'un type énuméré ne se retirent pas, ni les portefeuilles ajoutés (désactivables) ;
    // on rend les courses à moto possibles (le tricycle n'a jamais transporté de passager) et les espèces
    await q.query(
      `UPDATE vehicle_classes vc SET services = array_append(services, 'ride')
       FROM tenants t WHERE t.id = vc."tenantId" AND t."countryCode" = 'NE' AND vc.code = 'moto' AND NOT ('ride' = ANY(vc.services))`,
    );
    await q.query(
      `UPDATE tenants SET "paymentProviders" = (SELECT jsonb_agg(CASE WHEN e->>'method' = 'cash' THEN e || '{"enabled":true}'::jsonb ELSE e END) FROM jsonb_array_elements("paymentProviders") e)
       WHERE "countryCode" = 'NE'`,
    );
  }
}
