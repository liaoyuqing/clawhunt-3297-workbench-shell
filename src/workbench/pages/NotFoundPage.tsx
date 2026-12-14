import { Link } from 'react-router-dom';
import { t } from '../i18n';

export function NotFoundPage() {
  return (
    <section className="wb-error" data-testid="not-found-page">
      <p className="wb-error__code">{t('notFound.code')}</p>
      <h1 className="wb-error__title">{t('notFound.title')}</h1>
      <p className="wb-error__body">{t('notFound.body')}</p>
      <Link className="wb-error__link" to="/workbench">
        {t('page.back')}
      </Link>
    </section>
  );
}
