import { useEffect, useState } from 'react';
import { t } from '../i18n.js';
import { webAddress, iconForUrl, groupDisplayName } from '../state.js';
import { GlassDialog, GlassDialogContent, GlassDialogTitle, GlassDialogClose } from './liquid-glass/glass-dialog';
import { GlassButton } from './liquid-glass/glass-button';

/**
 * 通用编辑/添加弹窗：link 快捷方式、engine 搜索引擎、group 分类。
 */
export default function EditorDialog({ open, kind, original, groups, lang, onSave, onClose }) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [group, setGroup] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(original?.name || '');
    setUrl(original?.url || '');
    setGroup(original?.group || groups[0]?.id || '');
    setError('');
  }, [open, original, groups]);

  if (!open) return null;

  const nounKey = kind === 'group' ? 'editGroup' : kind === 'engine' ? 'editEngine' : 'editLink';
  const titleKey = original ? nounKey : kind === 'group' ? 'addGroup' : kind === 'engine' ? 'addEngine' : 'addLink';

  const submit = (ev) => {
    ev.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) { setError(t(lang, 'requiredName')); return; }

    const siblings = kind === 'engine'
      ? [] // 引擎去重由调用方结合内置项判断
      : kind === 'group' ? groups : [];
    if (siblings.some((e) => e.id !== original?.id && e.name?.toLowerCase() === trimmedName.toLowerCase())) {
      setError(t(lang, 'duplicateName')); return;
    }

    let href = null;
    if (kind !== 'group') {
      const address = webAddress(url.trim());
      if (!address) { setError(t(lang, 'invalidUrl')); return; }
      if (kind === 'engine' && address.protocol !== 'https:') { setError(t(lang, 'invalidHttps')); return; }
      if (kind === 'engine' && !(address.pathname + address.search + address.hash).includes('%s')) {
        setError(t(lang, 'needPercentS')); return;
      }
      href = address.href;
    }

    const item = { id: original?.id, name: trimmedName };
    if (href !== null) item.url = href;
    if (kind === 'link') {
      item.group = group;
      item.icon = original?.icon || iconForUrl(href) || '';
    }
    onSave(item);
  };

  return (
    <GlassDialog open={open} onOpenChange={(v) => !v && onClose()}>
      <GlassDialogContent className="editor-panel">
        <div className="dialog-heading">
          <GlassDialogTitle>{t(lang, titleKey)}</GlassDialogTitle>
          <GlassDialogClose aria-label="✕">✕</GlassDialogClose>
        </div>
        <form onSubmit={submit} className="editor-form">
          <label className="editor-row">
            <span>{t(lang, kind === 'group' ? 'name' : 'name')}</span>
            <input
              autoFocus
              maxLength={kind === 'group' ? 12 : 40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={kind === 'group' ? t(lang, 'groupNamePlaceholder') : t(lang, 'linkNamePlaceholder')}
            />
          </label>

          {kind !== 'group' && (
            <label className="editor-row">
              <span>{kind === 'engine' ? t(lang, 'engineUrlTemplate') : t(lang, 'url')}</span>
              <input
                type="text"
                spellCheck="false"
                maxLength={4096}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={kind === 'engine' ? 'https://example.com/search?q=%s' : t(lang, 'urlPlaceholder')}
              />
            </label>
          )}

          {kind === 'engine' && <p className="hint">{t(lang, 'templateHint')}</p>}

          {kind === 'link' && (
            <label className="editor-row">
              <span>{t(lang, 'group')}</span>
              <select value={group} onChange={(e) => setGroup(e.target.value)}>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>{groupDisplayName(g, lang)}</option>
                ))}
              </select>
            </label>
          )}

          {error && <p className="editor-error" role="alert">{error}</p>}

          <div className="editor-actions">
            <GlassButton size="sm" onClick={onClose}>{t(lang, 'cancel')}</GlassButton>
            <GlassButton size="sm" material="tinted" className="editor-save">{t(lang, 'save')}</GlassButton>
          </div>
        </form>
      </GlassDialogContent>
    </GlassDialog>
  );
}
