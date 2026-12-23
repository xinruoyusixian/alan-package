window.client_identity = (function() {
    'use strict';

    const iconBase = new URL('brand_icons/', document.currentScript.src).href;
    const wordmarks = new Set([
        'changhong','dahua','edifier','haier','hikvision','hisense','imou','iqoo',
        'konka','lenovo','oneplus','oppo','realme','samsung','skyworth',
        'sony','tmall','tmallgenie','ugreen','vivo'
    ]);
    const icons = new Set([
        ...wordmarks, 'android','apple','ezviz','google','huawei','iflytek',
        'tcl','windows','xiaodu','xiaomi','yi'
    ]);
    const iconAliases = new Map([['honor','huawei'], ['redmi','xiaomi']]);
    const systems = new Map([
        ['android','Android'], ['ios','iOS'], ['windows','Windows'],
        ['macos','macOS'], ['chromeos','ChromeOS'], ['linux','Linux']
    ]);

    function known(value) {
        const text = typeof value === 'string' ? value.trim() : '';
        return /^(unknown|--|-)$/i.test(text) ? '' : text;
    }

    function read(user) {
        const brand = known(user.brand);
        const os = known(user.os);
        const system = systems.get(os.toLowerCase()) || os;
        const icon = (brand || system).toLowerCase();
        return {brand, system, icon, model: known(user.model)};
    }

    function logo(icon, fallback) {
        const key = iconAliases.get(icon) || icon;
        if (!icons.has(key)) return fallback ? logo(fallback) : null;
        const image = document.createElement('img');
        image.className = 'user-brand-logo';
        image.classList.toggle('is-wordmark', wordmarks.has(key));
        image.dataset.brand = key;
        image.alt = '';
        image.onerror = function() {
            icons.delete(key);
            const next = fallback && logo(fallback);
            if (next) image.replaceWith(next);
            else image.remove();
        };
        image.src = iconBase + key + '.png';
        return image;
    }

    function macKey(value) {
        return String(value || '').trim().toLowerCase().replace(/-/g, ':');
    }

    function indexByMac(list) {
        const users = new Map();
        for (const user of list) {
            const key = macKey(user && user.mac);
            if (key && !users.has(key)) users.set(key, user);
        }
        return users;
    }

    function displayName(user) {
        for (const value of [user.nickname, user.hostname]) {
            const name = String(value || '').trim();
            if (name && name !== '*' && name !== '-' && macKey(name) !== macKey(user.mac)) return name;
        }
        return '';
    }

    function label(user) {
        const mac = String(user.mac || '').trim();
        const name = displayName(user);
        if (name) return name + ' (' + mac + ')';
        const ip = String(user.ip || '').trim();
        return ip && !['*', '-', '0.0.0.0'].includes(ip) ? mac + ' (' + ip + ')' : mac;
    }

    const colors = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#f97316','#ec4899','#84cc16','#6366f1'];
    function avatar(user) {
        const identity = read(user);
        const image = logo(identity.icon, identity.system.toLowerCase());
        const icon = document.createElement('span');
        icon.className = 'fwx-client-avatar';
        icon.setAttribute('aria-hidden', 'true');
        if (image) icon.appendChild(image);
        const name = displayName(user) || user.mac || '?';
        let hash = 0;
        for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
        const letter = document.createElement('span');
        letter.className = 'fwx-client-letter';
        letter.style.backgroundColor = colors[Math.abs(hash) % colors.length];
        letter.textContent = name.charAt(0).toUpperCase();
        icon.appendChild(letter);
        return icon;
    }

    function badge(user, text) {
        const row = document.createElement('span');
        row.className = 'fwx-client-label';
        const title = document.createElement('span');
        title.textContent = text === undefined ? label(user) : text;
        row.append(avatar(user), title);
        return row;
    }

    return {read, logo, macKey, indexByMac, displayName, label, avatar, badge};
})();
