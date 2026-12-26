window.WordFile = (() => {
    const page = { width: 11906, height: 16838, margin: 1134 }, room = page.width - 2 * page.margin, step = 454, bullet = 318;
    const blockTags = new Set(['ADDRESS', 'ARTICLE', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'HEADER', 'OL', 'P', 'PRE', 'SECTION', 'TABLE', 'UL']);
    const locales = { en: 'en-GB', mk: 'mk-MK', sq: 'sq-AL' };
    const names = { main: 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', links: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', packs: 'http://schemas.openxmlformats.org/package/2006' };
    const start = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    const space = `xmlns:w="${names.main}" xmlns:r="${names.links}"`;

    const safe = text => String(text).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const kinds = node => String(node.className || '').split(' ');
    const isBlock = node => node.nodeType === 1 && blockTags.has(node.tagName);
    const children = (node, tag) => [...node.childNodes].filter(child => child.tagName === tag);

    function words(node, marks = {}, exact = false) {
        return [...node.childNodes].flatMap(child => {
            if (child.nodeType === 3) return [{ ...marks, text: exact ? child.nodeValue : child.nodeValue.replace(/\s+/g, ' ') }];
            if (child.nodeType !== 1) return [];
            if (child.tagName === 'BR') return [{ text: '\n' }];
            if (kinds(child).includes('print-gap')) return [{ text: '_______' }];
            return words(child, { bold: marks.bold || ['B', 'STRONG', 'EM'].includes(child.tagName), small: marks.small || child.tagName === 'SMALL' }, exact);
        });
    }

    function trimmed(parts) {
        const list = parts.map(part => ({ ...part }));
        while (list.length && !list[0].text.trim()) list.shift();
        while (list.length && !list.at(-1).text.trim()) list.pop();
        if (list.length) {
            list[0].text = list[0].text.trimStart();
            list.at(-1).text = list.at(-1).text.trimEnd();
        }
        return list;
    }

    function run({ text, bold, small, size }) {
        const look = (bold ? '<w:b/>' : '') + (small ? '<w:color w:val="595959"/><w:sz w:val="19"/>' : size ? `<w:sz w:val="${size}"/>` : '');
        const content = text.split(/([\n\t])/).filter(Boolean).map(part => part === '\n' ? '<w:br/>' : part === '\t' ? '<w:tab/>' : `<w:t xml:space="preserve">${safe(part)}</w:t>`).join('');
        return `<w:r>${look ? `<w:rPr>${look}</w:rPr>` : ''}${content}</w:r>`;
    }

    const edge = (name, value, weight = 6) => `<w:${name} w:val="${value}" w:sz="${weight}" w:space="0" w:color="808080"/>`;
    const edges = (value, sides) => sides.map(side => edge(side, value)).join('');

    function create() {
        let fresh = false, apart = false, size = 0, lists = 1;

        function paragraph(parts, { style, number, left = 0, hanging = 0, ruled = false, tabs = [], after, line, align, keep = false } = {}) {
            const before = apart && !style ? 160 : undefined;
            const look = [
                style ? `<w:pStyle w:val="${style}"/>` : '',
                keep ? '<w:keepNext/>' : '',
                fresh ? '<w:pageBreakBefore/>' : '',
                number ? `<w:numPr><w:ilvl w:val="${number.level}"/><w:numId w:val="${number.list}"/></w:numPr>` : '',
                ruled ? `<w:pBdr>${edges('single', ['bottom', 'between'])}</w:pBdr>` : '',
                tabs.length ? `<w:tabs>${tabs.map(place => `<w:tab w:val="left" w:pos="${place}"/>`).join('')}</w:tabs>` : '',
                before === undefined && after === undefined && !line ? '' : `<w:spacing${before === undefined ? '' : ` w:before="${before}"`}${after === undefined ? '' : ` w:after="${after}"`}${line ? ` w:line="${line}" w:lineRule="exact"` : ''}/>`,
                left || hanging ? `<w:ind w:left="${left}"${hanging ? ` w:hanging="${hanging}"` : ''}/>` : '',
                align ? `<w:jc w:val="${align}"/>` : ''
            ].join('');
            fresh = apart = false;
            return `<w:p>${look ? `<w:pPr>${look}</w:pPr>` : ''}${trimmed(parts).map(part => run({ size, ...part })).join('')}</w:p>`;
        }

        const gap = () => paragraph([], { after: 0, line: 160 });

        function table(rows, { left = 0, borders = '', height = 0, padding = 100, align, middle = false, shares = rows[0].map(() => 1) } = {}) {
            const total = shares.reduce((sum, share) => sum + share, 0), widths = shares.map(share => Math.floor((room - left) * share / total));
            const cell = (content, place) => `<w:tc><w:tcPr><w:tcW w:w="${widths[place]}" w:type="dxa"/>${middle ? '<w:vAlign w:val="center"/>' : ''}</w:tcPr>${content || paragraph([], { after: 0, align })}</w:tc>`;
            return `<w:tbl><w:tblPr><w:tblW w:w="${widths.reduce((sum, width) => sum + width, 0)}" w:type="dxa"/>${left ? `<w:tblInd w:w="${left}" w:type="dxa"/>` : ''}${borders ? `<w:tblBorders>${borders}</w:tblBorders>` : ''}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="${padding}" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:bottom w:w="${padding}" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${widths.map(width => `<w:gridCol w:w="${width}"/>`).join('')}</w:tblGrid>${rows.map(row => `<w:tr>${height ? `<w:trPr><w:cantSplit/><w:trHeight w:val="${height}" w:hRule="atLeast"/></w:trPr>` : ''}${widths.map((_, place) => cell(row[place], place)).join('')}</w:tr>`).join('')}</w:tbl>${gap()}`;
        }

        const box = ['top', 'left', 'bottom', 'right'], whole = [...box, 'insideH', 'insideV'];
        const sealed = content => content && !content.endsWith('</w:p>') ? content + gap() : content;
        const inside = node => sealed(walk(node, 0));
        const rowsOf = node => ['THEAD', 'TBODY'].flatMap(tag => children(node, tag)).concat(node).flatMap(part => children(part, 'TR'));
        const sizeOf = node => words(node).reduce((sum, part) => sum + part.text.length, 0);
        const cellsOf = row => [...row.childNodes].filter(cell => ['TD', 'TH'].includes(cell.tagName));

        function numbered(node, left) {
            const own = kinds(node), [mark, text] = [...node.childNodes].filter(child => child.nodeType === 1);
            const hanging = step * (own.includes('is-time') ? 3 : own.includes('is-gap') ? 2 : 1), close = own.includes('is-inner') || own.includes('is-gap');
            return paragraph([...trimmed(words(mark, { bold: true })), { text: '\t' }, ...words(text)], { left: left + hanging, hanging, after: close ? 40 : 80 });
        }

        function grid(node, left) {
            const style = kinds(node), cards = style.includes('print-cards'), match = style.includes('print-match'), rows = rowsOf(node);
            const cell = part => children(part, 'P').map(line => numbered(line, 0)).join('') || paragraph(words(part, { bold: part.tagName === 'TH', ...(cards ? { size: 28 } : {}) }), { after: 0, ...(cards ? { align: 'center' } : {}) });
            const cells = rows.map(cellsOf), longest = place => Math.max(...cells.map(row => row[place] ? sizeOf(row[place]) : 0)), content = cells.map(row => row.map(cell));
            if (cards) return table(content, { borders: edges('dashed', whole), height: 1980, padding: 60, align: 'center', middle: true });
            if (match) return table(content, { left: left + step, padding: 40 });
            return table(content, { left, borders: edges('single', whole), height: 440, padding: 60, shares: cells[0].map((_, place) => Math.min(40, Math.max(9, longest(place)))) });
        }

        function parts(node) {
            const list = [];
            for (const child of node.childNodes) {
                if (isBlock(child)) list.push({ block: child });
                else if (list.at(-1)?.inline) list.at(-1).inline.push(child);
                else list.push({ inline: [child] });
            }
            return list.filter(part => part.block || part.inline.some(child => child.nodeType === 1 || child.nodeValue.trim()));
        }

        function list(node, left, level) {
            const id = node.tagName === 'OL' ? ++lists : 1, inset = left + step * (level + 1);
            return children(node, 'LI').map(item => parts(item).map((part, place) => {
                const text = part.inline ? { childNodes: part.inline } : part.block.tagName === 'P' ? part.block : null;
                if (text) return paragraph(words(text), { after: 60, left: inset, ...(place ? {} : { hanging: bullet, number: { level, list: id } }) });
                return ['UL', 'OL'].includes(part.block.tagName) ? list(part.block, left, level + 1) : block(part.block, inset);
            }).join('')).join('');
        }

        function block(node, left) {
            const own = kinds(node), is = name => own.includes(name), tag = node.tagName;
            if (is('print-new-page')) fresh = true;
            if (is('print-item')) apart = true;
            if (is('print-fields')) {
                const fields = children(node, 'P');
                return table([fields.map(field => paragraph(words(field, { small: true }), { after: 0 }))], { borders: edges('single', ['bottom']), height: 700, padding: 40, shares: fields.map((field, place) => place ? Math.max(12, sizeOf(field) + 4) : 42) });
            }
            if (is('print-lines')) return node.childNodes.length ? [...node.childNodes].map(() => paragraph([], { ruled: true, after: 0, line: 500, left: left || step })).join('') + gap() : '';
            if (is('print-space')) return table([['']], { borders: edges('single', box), height: 3000 });
            if (is('ainow-pairs')) return table([[...node.childNodes].filter(child => child.nodeType === 1).map(inside)], { borders: edges('single', whole) });
            if (['print-box', 'ainow-note'].some(is)) return table([[inside(node)]], { borders: edges('single', box) });
            if (is('print-prompt')) return table([[paragraph(words(node, {}, true), { after: 0 })]], { borders: edges('single', box) });
            if (tag === 'TABLE') return grid(node, left);
            if (tag === 'UL' || tag === 'OL') return list(node, left + (is('print-part') ? step : 0), 0);
            if (/^H[1-6]$/.test(tag)) return paragraph(words(node), { style: 'Heading' + Math.min(4, tag[1]), keep: true });
            if (is('print-read')) {
                size = 26;
                const text = walk(node, left);
                size = 0;
                return text;
            }
            if (is('print-row')) return numbered(node, left + (is('is-inner') ? step : 0));
            const inset = left + (is('print-part') ? step : 0);
            if (is('print-spread')) return paragraph([...node.childNodes].flatMap((child, place) => [...(place ? [{ text: '\t' }] : []), ...words(child)]), { left: inset, tabs: [1, 2, 3].map(place => inset + place * 2000) });
            if (tag === 'PRE') return paragraph(words(node, {}, true), { left: inset });
            return parts(node).map(part => part.inline ? paragraph(words({ childNodes: part.inline }, is('print-hint') ? { small: true } : {}), { left: inset }) : block(part.block, inset)).join('');
        }

        const walk = (node, left) => parts(node).map(part => part.inline ? paragraph(words({ childNodes: part.inline }), { left }) : block(part.block, left)).join('');
        return { body: node => walk(node, 0), lists: () => lists };
    }

    const heading = (level, size, before) => `<w:style w:type="paragraph" w:styleId="Heading${level}"><w:name w:val="heading ${level}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="${before}" w:after="120"/><w:outlineLvl w:val="${level - 1}"/></w:pPr><w:rPr><w:b/><w:sz w:val="${size}"/></w:rPr></w:style>`;

    const styles = lang => `${start}<w:styles ${space}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="${locales[lang] || locales.en}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style><w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/></w:tblPr></w:style>${heading(1, 34, 0)}${heading(2, 26, 240)}${heading(3, 23, 200)}${heading(4, 22, 160)}</w:styles>`;

    function numbering(lists) {
        const level = (place, format, text) => `<w:lvl w:ilvl="${place}"><w:start w:val="1"/><w:numFmt w:val="${format}"/><w:lvlText w:val="${text}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${step * (place + 1)}" w:hanging="${bullet}"/></w:pPr></w:lvl>`;
        const kind = (id, format, text) => `<w:abstractNum w:abstractNumId="${id}"><w:multiLevelType w:val="hybridMultilevel"/>${[0, 1, 2].map(place => level(place, format, text(place))).join('')}</w:abstractNum>`;
        const restart = '<w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride>';
        return `${start}<w:numbering ${space}>${kind(0, 'bullet', () => '•')}${kind(1, 'decimal', place => `%${place + 1}.`)}<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>${Array.from({ length: lists - 1 }, (_, place) => `<w:num w:numId="${place + 2}"><w:abstractNumId w:val="1"/>${restart}</w:num>`).join('')}</w:numbering>`;
    }

    const field = name => `<w:fldSimple w:instr=" ${name} "><w:r><w:t>1</w:t></w:r></w:fldSimple>`;
    const footer = `${start}<w:ftr ${space}><w:p><w:pPr><w:tabs><w:tab w:val="right" w:pos="${room}"/></w:tabs><w:spacing w:after="0"/></w:pPr>${run({ text: 'edu.ainow.mk\t' })}${field('PAGE')}${run({ text: ' / ' })}${field('NUMPAGES')}</w:p></w:ftr>`;
    const settings = `${start}<w:settings ${space}><w:defaultTabStop w:val="${step}"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`;
    const partTypes = { document: 'document.main', styles: 'styles', numbering: 'numbering', settings: 'settings', footer1: 'footer' };
    const contentTypes = `${start}<Types xmlns="${names.packs}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${Object.entries(partTypes).map(([file, type]) => `<Override PartName="/word/${file}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${type}+xml"/>`).join('')}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`;
    const relations = list => `${start}<Relationships xmlns="${names.packs}/relationships">${list.map(([type, target], place) => `<Relationship Id="rId${place + 1}" Type="${type}" Target="${target}"/>`).join('')}</Relationships>`;
    const core = title => `${start}<cp:coreProperties xmlns:cp="${names.packs}/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${safe(title)}</dc:title><dc:creator>AINOW</dc:creator></cp:coreProperties>`;

    function build(root, { title, lang }) {
        const text = create(), body = text.body(root), end = body.endsWith('</w:p>') ? '' : '<w:p/>', type = names.links + '/';
        return AINOWZip({
            '[Content_Types].xml': contentTypes,
            '_rels/.rels': relations([[type + 'officeDocument', 'word/document.xml'], [names.packs + '/relationships/metadata/core-properties', 'docProps/core.xml']]),
            'docProps/core.xml': core(title),
            'word/document.xml': `${start}<w:document ${space}><w:body>${body}${end}<w:sectPr><w:footerReference w:type="default" r:id="rId1"/><w:pgSz w:w="${page.width}" w:h="${page.height}"/><w:pgMar w:top="${page.margin}" w:right="${page.margin}" w:bottom="${page.margin}" w:left="${page.margin}" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`,
            'word/_rels/document.xml.rels': relations([['footer', 'footer1'], ['styles', 'styles'], ['numbering', 'numbering'], ['settings', 'settings']].map(([name, file]) => [type + name, file + '.xml'])),
            'word/styles.xml': styles(lang),
            'word/numbering.xml': numbering(text.lists()),
            'word/settings.xml': settings,
            'word/footer1.xml': footer
        });
    }

    return { fromHtml: (html, options) => build(new DOMParser().parseFromString(html, 'text/html').body, options) };
})();
