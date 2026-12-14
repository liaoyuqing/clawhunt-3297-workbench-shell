import { Card, Tag } from 'tdesign-react';
import { t } from '../i18n';
import type { RouteConfig } from '../menu/types';

export function SectionPage({ config }: { config: RouteConfig }) {
  const permissions = config.permissions ?? [];
  return (
    <section className="wb-page" data-route-key={config.key}>
      <div className="wb-page__head">
        <h1 className="wb-page__title">{t(config.titleKey)}</h1>
        <Tag theme="primary" variant="light">
          {t('page.tag.module')}
        </Tag>
      </div>
      <Card bordered className="wb-card">
        <p className="wb-page__lead">{t('page.body.line1')}</p>
        <dl className="wb-meta">
          <div className="wb-meta__row">
            <dt>{t('page.meta.path')}</dt>
            <dd>{config.path}</dd>
          </div>
          <div className="wb-meta__row">
            <dt>{t('page.meta.module')}</dt>
            <dd>{config.module}</dd>
          </div>
          <div className="wb-meta__row">
            <dt>{t('page.meta.permissions')}</dt>
            <dd>{permissions.length > 0 ? permissions.join(' / ') : t('page.meta.none')}</dd>
          </div>
        </dl>
      </Card>
    </section>
  );
}
