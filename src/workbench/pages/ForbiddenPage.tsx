import { Link } from 'react-router-dom';
import { t } from '../i18n';

export function ForbiddenPage() {
  return (
    <section className="wb-error" data-testid="forbidden-page">
      <p className="wb-error__code">{t('forbidden.code')}</p>
      <h1 className="wb-error__title">{t('forbidden.title')}</h1>
      <p className="wb-error__body">{t('forbidden.body')}</p>
      <Link className="wb-error__link" to="/workbench">
        {t('page.back')}
      </Link>
    </section>
  );
}
