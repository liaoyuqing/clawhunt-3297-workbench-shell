import { Badge } from 'tdesign-react';
import { t } from '../i18n';
import type { BadgeCounts, MenuGroupNode } from '../menu/types';
import { MenuIcon } from './MenuIcon';

export interface SideMenuProps {
  groups: readonly MenuGroupNode[];
  activeKey: string | null;
  expandedKeys: readonly string[];
  badgeCounts: BadgeCounts;
  onToggleGroup: (groupKey: string) => void;
  onSelect: (path: string) => void;
}

export function SideMenu({
  groups,
  activeKey,
  expandedKeys,
  badgeCounts,
  onToggleGroup,
  onSelect,
}: SideMenuProps) {
  return (
    <nav className="wb-side" aria-label={t('menu.aria.main')}>
      {groups.length === 0 ? (
        <p className="wb-side__empty">{t('menu.empty')}</p>
      ) : (
        <ul className="wb-side__groups">
          {groups.map((group) => {
            const expanded = expandedKeys.includes(group.key);
            const panelId = 'wb-menu-panel-' + group.key;
            return (
              <li key={group.key} className="wb-side__group">
                <button
                  type="button"
                  className="wb-side__group-toggle"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => onToggleGroup(group.key)}
                >
                  <MenuIcon name={group.icon} />
                  <span className="wb-side__group-title">{t(group.titleKey)}</span>
                  <span
                    className={expanded ? 'wb-side__chevron is-open' : 'wb-side__chevron'}
                    aria-hidden="true"
                  />
                </button>
                {expanded ? (
                  <ul id={panelId} className="wb-side__items">
                    {group.children.map((item) => {
                      const isActive = item.key === activeKey;
                      const badge = item.badgeKey ? badgeCounts[item.badgeKey] ?? 0 : 0;
                      return (
                        <li key={item.key}>
                          <a
                            className={isActive ? 'wb-side__item is-active' : 'wb-side__item'}
                            href={item.path}
                            aria-current={isActive ? 'page' : undefined}
                            target={item.external ? '_blank' : undefined}
                            rel={item.external ? 'noopener noreferrer' : undefined}
                            onClick={(event) => {
                              if (item.external) return;
                              event.preventDefault();
                              onSelect(item.path);
                            }}
                          >
                            <MenuIcon name={item.icon} />
                            <span className="wb-side__item-title">{t(item.titleKey)}</span>
                            {badge > 0 ? (
                              <span className="wb-side__badge">
                                <Badge count={badge} maxCount={99} />
                              </span>
                            ) : null}
                            {item.external ? (
                              <span className="wb-side__external" aria-hidden="true">
                                ↗
                              </span>
                            ) : null}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </nav>
  );
}
