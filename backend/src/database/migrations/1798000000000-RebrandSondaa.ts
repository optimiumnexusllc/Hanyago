import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Sonda devient Sondaa : renomme la marque par défaut d'une installation existante.
 * Ne touche que les valeurs d'origine (slug, nom, nom de l'app, raison sociale par défaut) :
 * une valeur déjà personnalisée par l'exploitant est laissée telle quelle.
 * Sans effet sur une base neuve, où le seed crée directement « sondaa-ne ».
 */
export class RebrandSondaa1798000000000 implements MigrationInterface {
  name = 'RebrandSondaa1798000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await this.rename(queryRunner, ['sonda-ne', 'sondaa-ne'], ['Sonda Niger', 'Sondaa Niger'], ['Sondaa', ['Sonda', 'SONDA']], ['Sonda SARL', 'Sondaa SARL']);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await this.rename(queryRunner, ['sondaa-ne', 'sonda-ne'], ['Sondaa Niger', 'Sonda Niger'], ['Sonda', ['Sondaa', 'SONDAA']], ['Sondaa SARL', 'Sonda SARL']);
  }

  private async rename(
    queryRunner: QueryRunner,
    slug: readonly [string, string],
    name: readonly [string, string],
    app: readonly [string, readonly string[]],
    legal: readonly [string, string],
  ): Promise<void> {
    const [from, to] = slug;
    // le slug cible ne doit pas déjà exister (index unique) : dans ce cas on ne renomme rien
    await queryRunner.query(
      `UPDATE "tenants" SET "slug" = $2 WHERE "slug" = $1 AND NOT EXISTS (SELECT 1 FROM "tenants" WHERE "slug" = $2)`,
      [from, to],
    );
    await queryRunner.query(`UPDATE "tenants" SET "name" = $3 WHERE "slug" = $1 AND "name" = $2`, [to, name[0], name[1]]);
    // nom de l'app : seules les graphies de l'ancien nom sont remplacées
    await queryRunner.query(
      `UPDATE "tenants" SET "branding" = jsonb_set("branding", '{appName}', to_jsonb($2::text))
        WHERE "slug" = $1 AND "branding"->>'appName' = ANY($3::text[])`,
      [to, app[0], [...app[1]]],
    );
    await queryRunner.query(
      `UPDATE "tenants" SET "branding" = jsonb_set("branding", '{legalName}', to_jsonb($3::text))
        WHERE "slug" = $1 AND "branding"->>'legalName' = $2`,
      [to, legal[0], legal[1]],
    );
  }
}
