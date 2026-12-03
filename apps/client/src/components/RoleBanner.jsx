import { useI18n } from '../i18n/I18nProvider.jsx'
import { Icon } from './Icon.jsx'

export function RoleBanner({ role }) {
  const { t } = useI18n()
  const bad = role.role !== 'honest'

  return (
    <div className={`role-banner ${bad ? 'bad' : ''}`}>
      <span className="role-icon" aria-hidden="true">
        <Icon name={bad ? 'mask' : 'card'} size={16} />
      </span>
      <span className="role-tag">{bad ? t(`role.${role.role}`) : t('role.secretLabel')}</span>
      {bad ? (
        <span className="role-note">{t(`role.${role.role}Note`)}</span>
      ) : (
        <strong className="role-secret">{role.secret}</strong>
      )}
    </div>
  )
}
