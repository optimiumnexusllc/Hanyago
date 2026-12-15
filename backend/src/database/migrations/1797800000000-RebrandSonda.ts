import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * HanyaGo devient Sonda : renomme la marque par défaut d'une installation existante.
 * Ne touche que les valeurs d'origine (slug, nom, nom de l'app, raison sociale par défaut) :
 * une valeur déjà personnalisée par l'exploitant est laissée telle quelle.
 * Sans effet sur une base neuve, où le seed crée directement « sonda-ne ».
 */
export class RebrandSonda1797800000000 implements MigrationInterface {
  name = 'RebrandSonda1797800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await this.rename(queryRunner, { slug: ['hanyago-ne', 'sonda-ne'], name: ['Hanyago Niger', 'Sonda Niger'], app: ['Sonda'], legal: ['Hanyago SARL', 'Sonda SARL'] });
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await this.rename(queryRunner, { slug: ['sonda-ne', 'hanyago-ne'], name: ['Sonda Niger', 'Hanyago Niger'], app: ['Hanyago'], legal: ['Sonda SARL', 'Hanyago SARL'] });
  }

  private async rename(
    queryRunner: QueryRunner,
    v: { slug: [string, string]; name: [string, string]; app: [string]; legal: [string, string] },
  ): Promise<void> {
    const [from, to] = v.slug;
    // le slug cible ne doit pas déjà exister (index unique) : dans ce cas on ne renomme rien
    await queryRunner.query(
      `UPDATE "tenants" SET "slug" = $2 WHERE "slug" = $1 AND NOT EXISTS (SELECT 1 FROM "tenants" WHERE "slug" = $2)`,
      [from, to],
    );
    await queryRunner.query(`UPDATE "tenants" SET "name" = $3 WHERE "slug" = $1 AND "name" = $2`, [to, v.name[0], v.name[1]]);
    // nom de l'app : seules les graphies de l'ancienne marque sont remplacées
    const oldApps = v.app[0] === 'Sonda' ? ['Hanyago', 'HanyaGo', 'HANYAGO'] : ['Sonda'];
    await queryRunner.query(
      `UPDATE "tenants" SET "branding" = jsonb_set("branding", '{appName}', to_jsonb($2::text))
        WHERE "slug" = $1 AND "branding"->>'appName' = ANY($3::text[])`,
      [to, v.app[0], oldApps],
    );
    await queryRunner.query(
      `UPDATE "tenants" SET "branding" = jsonb_set("branding", '{legalName}', to_jsonb($3::text))
        WHERE "slug" = $1 AND "branding"->>'legalName' = $2`,
      [to, v.legal[0], v.legal[1]],
    );
  }
}
