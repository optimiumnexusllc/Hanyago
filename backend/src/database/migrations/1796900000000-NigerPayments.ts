import { MigrationInterface, QueryRunner } from 'typeorm';

/** Niger : ajout de Zamani Cash (ex-Orange Money Niger) aux moyens de paiement */
export class NigerPayments1796900000000 implements MigrationInterface {
  name = 'NigerPayments1796900000000';
  // Postgres 12+ accepte ADD VALUE dans une transaction (image Docker : Postgres 16)

  public async up(q: QueryRunner): Promise<void> {
    for (const t of ['drivers_payoutmethod_enum', 'payments_method_enum', 'rides_paymentmethod_enum']) {
      await q.query(`ALTER TYPE "public"."${t}" ADD VALUE IF NOT EXISTS 'zamani_cash' AFTER 'airtel_money'`);
    }
  }

  public async down(): Promise<void> {
    // Postgres ne sait pas retirer une valeur d'un type enum : sans effet
  }
}
