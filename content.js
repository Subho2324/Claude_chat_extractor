(function () {
  'use strict';

  // ── Minimal HTML → Markdown converter ────────────────────────────────────
  function htmlToMd(el) {
    function walk(node) {
      if (node.nodeType === 3) return node.textContent;
      if (node.nodeType !== 1) return '';

      const tag = node.tagName.toLowerCase();
      const inner = () => Array.from(node.childNodes).map(walk).join('');

      if (tag === 'br') return '\n';
      if (tag === 'hr') return '\n\n---\n\n';
      if (/^h[1-6]$/.test(tag)) return '\n\n' + '#'.repeat(+tag[1]) + ' ' + inner().trim() + '\n\n';
      if (tag === 'p') return '\n\n' + inner().trim() + '\n\n';
      if (tag === 'strong' || tag === 'b') return '**' + inner().trim() + '**';
      if (tag === 'em' || tag === 'i') return '_' + inner().trim() + '_';
      if (tag === 'a') return '[' + inner() + '](' + (node.getAttribute('href') || '') + ')';

      if (tag === 'code' && node.parentNode.tagName.toLowerCase() !== 'pre') {
        return '`' + node.textContent + '`';
      }
      if (tag === 'pre') {
        const codeEl = node.querySelector('code');
        const lang = codeEl ? (codeEl.className.match(/language-(\S+)/) || [])[1] || '' : '';
        const text = codeEl ? codeEl.textContent : node.textContent;
        return '\n\n```' + lang + '\n' + text + '\n```\n\n';
      }

      if (tag === 'ul') {
        return '\n\n' + Array.from(node.children).map(li => '- ' + walk(li).trim()).join('\n') + '\n\n';
      }
      if (tag === 'ol') {
        return '\n\n' + Array.from(node.children).map((li, i) => (i+1) + '. ' + walk(li).trim()).join('\n') + '\n\n';
      }
      if (tag === 'li') return inner();

      if (tag === 'blockquote') return inner().split('\n').map(l => '> ' + l).join('\n');

      if (['script','style','svg','button','noscript'].includes(tag)) return '';

      return inner();
    }

    return walk(el)
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  // ── Inject button ─────────────────────────────────────────────────────────
  function inject() {
    if (document.getElementById('claude-extractor-btn')) return;

    const btn = document.createElement('button');
    btn.id = 'claude-extractor-btn';
    btn.innerText = '⬇ Export Chat';
    Object.assign(btn.style, {
      position: 'fixed', bottom: '80px', right: '20px', zIndex: '99999',
      padding: '10px 16px', background: '#d97706', color: '#fff',
      border: 'none', borderRadius: '8px', fontFamily: 'system-ui, sans-serif',
      fontSize: '13px', fontWeight: '600', cursor: 'pointer',
      boxShadow: '0 4px 12px rgba(0,0,0,0.3)', transition: 'opacity 0.2s',
    });
    btn.addEventListener('mouseenter', () => btn.style.opacity = '0.85');
    btn.addEventListener('mouseleave', () => btn.style.opacity = '1');
    document.body.appendChild(btn);

    btn.addEventListener('click', () => {
      btn.innerText = '⏳ Extracting...';
      btn.disabled = true;

      try {
        // Claude turns
        const claudeTurns = [...document.querySelectorAll('[data-is-streaming]')].map(el => {
          const clone = el.cloneNode(true);
          clone.querySelectorAll('[class*="font-title"],[class*="thinking-block"],[class*="font-small"]')
               .forEach(n => n.remove());
          return { el, who: '🤖 Claude', content: clone.querySelector('[class*="standard-markdown"]') || clone };
        });

        // User turns
        const userTurns = [...document.querySelectorAll('[class*="font-user-message"]')].map(el => ({
          el, who: '🧑 You', content: el
        }));

        if (!claudeTurns.length && !userTurns.length) {
          alert('No messages found. Make sure you\'re on a chat page.');
          btn.innerText = '⬇ Export Chat'; btn.disabled = false; return;
        }

        const all = [...claudeTurns, ...userTurns]
          .sort((a, b) => a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1);

        const titleEl = document.querySelector('span[class*="truncate"][class*="font-bold"], span[class*="truncate"][class*="font-base-bold"]');
        const title = titleEl?.innerText?.trim() || document.title.replace(' - Claude', '').trim() || 'Claude Chat';

        let md = `# ${title}\n\n*Exported: ${new Date().toLocaleString()}*\n\n---\n\n`;
        all.forEach(({ content, who }) => {
          const text = htmlToMd(content).trim();
          if (text) md += `## ${who}\n\n${text}\n\n---\n\n`;
        });

        const filename = title.replace(/[^a-z0-9]/gi, '-').toLowerCase().replace(/-+/g, '-') + '.md';
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }));
        a.download = filename;
        a.click();
        URL.revokeObjectURL(a.href);

        btn.innerText = '✅ Done!';
        setTimeout(() => { btn.innerText = '⬇ Export Chat'; btn.disabled = false; }, 2000);

      } catch (err) {
        alert('Extraction failed: ' + err.message);
        console.error(err);
        btn.innerText = '⬇ Export Chat'; btn.disabled = false;
      }
    });
  }

  inject();
  new MutationObserver(() => { if (!document.getElementById('claude-extractor-btn')) inject(); })
    .observe(document.body, { childList: true, subtree: true });

})();
