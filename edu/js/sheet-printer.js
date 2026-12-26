window.ResourcePrinter = {
    site: 'edu.ainow.mk',
    page: { width: 794, height: 1123, side: 57, top: 91, bottom: 64, scale: 2 },

    styles: `
body{margin:0}
.sheet{background:white;color:black;font:400 14.5px/1.42 -apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;overflow-wrap:break-word}
.sheet *{box-sizing:border-box;margin:0;padding:0}
.sheet :is(h1,h2,h3,h4,h5,h6){font-weight:600;line-height:1.35;break-after:avoid}
.sheet :is(ul,ol){padding-left:24px}
.sheet li+li{margin-top:3px}
.sheet pre{font:inherit;white-space:pre-wrap}
.sheet em{font-style:normal;font-weight:600}
.sheet strong{font-weight:600}
.sheet small{color:dimgray;font-size:13px}
.print-header{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:18px;padding-bottom:10px;border-bottom:1px solid black;font-weight:600;text-align:right}
.print-header svg{display:block;width:108px;height:auto}
.print-new-page{break-before:page}
.sheet .print-module-title{margin-bottom:5px;font-size:22px}
.sheet .print-module>p{margin-bottom:9px}
.sheet .print-hint{color:dimgray;font-size:13px}
.sheet .print-fields{display:flex;flex-wrap:wrap;gap:12px 18px;margin:12px 0 18px}
.sheet .print-fields p{flex:1 1 auto;min-width:76px;padding-bottom:22px;border-bottom:1px solid black;font-size:13px;line-height:1.35}
.sheet .print-fields p:first-child{flex:6 1 210px}
.sheet .print-group{margin:20px 0 10px;font-size:16px}
.sheet .print-item{margin-bottom:15px;break-inside:avoid}
.sheet .print-item.is-long{break-inside:auto}
.sheet .print-item-title{margin-bottom:5px;font-size:16px}
.sheet .print-label{margin-bottom:5px;font-size:14.5px}
.sheet .print-row{display:grid;grid-template-columns:28px minmax(0,1fr);margin-bottom:5px}
.sheet .print-row b{font-weight:600}
.sheet .print-row.is-inner{grid-template-columns:26px minmax(0,1fr);margin-bottom:0}
.sheet .print-row.is-time{grid-template-columns:92px minmax(0,1fr)}
.sheet .print-row.is-gap{grid-template-columns:46px minmax(0,1fr);margin-bottom:0}
.sheet .print-part{margin-left:28px}
.sheet .print-part+*{margin-top:5px}
.sheet .print-options{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:3px 24px;margin:5px 0 0 28px}
.sheet .print-options.is-wide{grid-template-columns:minmax(0,1fr)}
.sheet .print-spread{display:flex;gap:44px;margin-top:2px}
.sheet .print-match{width:calc(100% - 28px);margin:2px 0 0 28px;border-collapse:collapse}
.sheet .print-match td{width:50%;padding:4px 16px 4px 0;vertical-align:top}
.sheet .print-gap{display:inline-block;width:36px;border-bottom:1px solid black}
.sheet .print-lines i{display:block;height:30px;border-bottom:1px solid gray}
.sheet :is(.print-row,.print-part)+.print-lines{margin:0 0 0 28px}
.sheet .print-steps{margin:10px 0 12px}
.sheet .print-space{height:170px;border:1px solid gray;border-radius:6px}
.sheet .print-box{margin:10px 0 12px;padding:10px 14px;border:1px solid gray;border-radius:6px;break-inside:avoid}
.sheet .print-box p+p{margin-top:4px}
.sheet .print-read p+p{margin-top:10px}
.sheet .print-read{font-size:16.5px;line-height:1.6}
.sheet .print-grid{width:100%;border-collapse:collapse}
.sheet .print-grid :is(th,td){padding:6px 9px;border:1px solid gray;text-align:left;vertical-align:top}
.sheet .print-grid td{height:32px}
.sheet .print-grid th{font-weight:600}
.sheet .print-cards{width:100%;border-collapse:collapse;table-layout:fixed}
.sheet .print-cards td{height:136px;padding:14px 18px;border:1px dashed gray;font-size:19px;line-height:1.4;text-align:center;vertical-align:middle}
.sheet .print-cards tr{break-inside:avoid}
.sheet .print-text>*{margin-bottom:10px;break-inside:avoid}
.sheet .print-text>:is(h2,h3){margin-top:18px;font-size:16px}
.sheet .print-text>:is(h4,h5,h6){margin-top:14px;font-size:15px}
.sheet .print-prompt{padding:12px 16px;border:1px solid silver;border-radius:8px;white-space:pre-wrap}
.sheet :is(.ainow-note,.ainow-pairs>*){padding:12px 16px;border:1px solid silver;border-radius:8px}
.sheet .ainow-pairs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:12px}
.sheet :is(.ainow-note,.ainow-pairs>*)>*+*{margin-top:8px}
.sheet .print-module.is-tight{font-size:13.5px;line-height:1.36}
.sheet .is-tight .print-read{font-size:15.5px;line-height:1.5}
.sheet .is-tight .print-lines i{height:28px}
.sheet .is-tight .print-grid td{height:30px}
.sheet .is-tight :is(.print-item,.print-fields){margin-bottom:11px}
.print-empty{margin:0;padding:72px 12px;color:dimgray;text-align:center}
.is-preview .print-new-page{position:relative;margin-top:40px;padding-top:36px;border-top:1px dashed gray}
.is-preview .print-new-page::before{content:attr(data-note);position:absolute;top:-11px;left:50%;padding:0 10px;background:white;color:dimgray;font-size:12.5px;line-height:20px;white-space:nowrap;transform:translateX(-50%)}
.is-preview .print-grid{table-layout:fixed}
.is-preview .print-grid :is(th,td){overflow-wrap:anywhere}
.print-table{width:100%;border-collapse:collapse;table-layout:fixed}
.sheet .print-table>*>tr>td{padding:0 15mm}
.sheet .print-table>thead>tr>td{padding:10mm 15mm 0}
.sheet .print-table>tfoot>tr>td{height:17mm}
.print-footer{position:fixed;right:15mm;bottom:8mm;left:15mm;display:flex;justify-content:space-between;padding-top:6px;border-top:1px solid silver;font-size:13px}
@page{size:A4;margin:0}
`,

    header(name) {
        return AINOWUi.markup('div', { className: 'print-header' }, AINOWUi.markup('span', { dangerouslySetInnerHTML: { __html: AINOWPlatform.logo() } }), AINOWUi.markup('p', null, name));
    },

    pdfHtml(sheet, name) {
        return `<style>${this.styles}</style><div class="sheet">${this.header(name)}${sheet}</div>`;
    },

    previewHtml(sheet, name) {
        const shown = sheet.replace(/<(\/?)h([1-4])\b/g, (tag, close, level) => `<${close}h${+level + 2}`);
        return `<style>${this.styles}</style><div class="sheet is-preview">${this.header(name)}${shown}</div>`;
    },

    emptyHtml(text) {
        return `<style>${this.styles}</style>${AINOWUi.markup('p', { className: 'print-empty' }, text)}`;
    },

    printHtml(sheet, name) {
        return `<style>${this.styles}</style><div class="sheet"><table class="print-table"><thead><tr><td>${this.header(name)}</td></tr></thead><tfoot><tr><td></td></tr></tfoot><tbody><tr><td>${sheet}</td></tr></tbody></table><div class="print-footer"><span>${this.site}</span><span>${this.date()}</span></div></div>`;
    },

    documentHtml(body, name) {
        return `<!DOCTYPE html><html lang="${I18n.lang}"><head><meta charset="UTF-8">${AINOWUi.markup('title', null, 'AINOW - ' + name)}</head><body>${body}</body></html>`;
    },

    openFrame(id, body, name) {
        document.getElementById(id)?.remove();
        const frame = document.createElement('iframe');
        frame.id = id;
        frame.tabIndex = -1;
        frame.setAttribute('aria-hidden', 'true');
        frame.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:210mm;height:297mm;border:none;';
        document.body.appendChild(frame);
        frame.contentDocument.open();
        frame.contentDocument.write(this.documentHtml(body, name));
        frame.contentDocument.close();
        this.tighten(frame.contentDocument);
        return frame;
    },

    tighten(paper) {
        const { height, top, bottom } = this.page, room = height - top - bottom;
        for (const part of paper.querySelectorAll('.print-module')) {
            const pages = part.getBoundingClientRect().height / room;
            if (pages > 1 && pages <= 1.1) part.classList.add('is-tight');
        }
    },

    print(sheet, name) {
        const body = this.printHtml(sheet, name), frame = this.openFrame('resources-print', body, name);
        setTimeout(() => {
            try {
                frame.contentWindow.focus();
                frame.contentWindow.print();
            } catch (_) {
                const address = URL.createObjectURL(new Blob([this.documentHtml(body, name)], { type: 'text/html' }));
                window.open(address, '_blank', 'noopener');
                setTimeout(() => URL.revokeObjectURL(address), 10000);
            }
            setTimeout(() => frame.remove(), 2000);
        }, 400);
    },

    date(date = new Date()) {
        return `${date.getDate()}.${date.getMonth() + 1}.${date.getFullYear()}`;
    },

    fileName(kind, ending, date = new Date()) {
        const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(part => String(part).padStart(2, '0')).join('-');
        return `AINOW-${kind[0].toUpperCase()}${kind.slice(1)}-${day}.${ending}`;
    },

    word(sheet, name, kind) {
        const file = new Blob([WordFile.fromHtml(sheet, { title: name, lang: I18n.lang })], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
        const address = URL.createObjectURL(file), link = Object.assign(document.createElement('a'), { href: address, download: this.fileName(kind, 'docx') });
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(address), 10000);
    },

    async loadLibraries() {
        const load = src => new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = () => { script.remove(); reject(new Error(src)); };
            document.head.appendChild(script);
        });
        if (!window.html2canvas) await load('js/lib/html2canvas.min.js');
        if (!window.jspdf) await load('js/lib/jspdf.min.js');
    },

    paperFrame(id, sheet, name) {
        const { width, side } = this.page;
        return this.openFrame(id, `<style>#paper{box-sizing:border-box;width:${width}px;padding:0 ${side}px;background:white}</style><div id="paper">${this.pdfHtml(sheet, name)}</div>`, name);
    },

    count(sheet, name) {
        const { height, top, bottom } = this.page, frame = this.paperFrame('resources-count', sheet, name);
        try {
            const paper = frame.contentDocument.getElementById('paper');
            paper.querySelector('.print-header').remove();
            const layout = this.measurePages(paper), pages = this.planPages(layout, height - top - bottom);
            return [...paper.querySelectorAll('.print-module')].map((part, index) => ({
                teacher: part.classList.contains('is-key'),
                pages: pages.filter(page => page.top >= layout.starts[index] && page.top < (layout.starts[index + 1] ?? Infinity)).length
            }));
        } finally {
            frame.remove();
        }
    },

    async save(sheet, name, kind, progress) {
        const { width, height, top, bottom, scale } = this.page;
        await this.loadLibraries();
        const frame = this.paperFrame('resources-pdf', sheet, name);
        try {
            const paper = frame.contentDocument.getElementById('paper'), header = paper.querySelector('.print-header'), settings = { scale, backgroundColor: 'white', logging: false };
            const band = await html2canvas(header, settings);
            header.remove();
            const origin = paper.getBoundingClientRect().top;
            const blocks = [...paper.querySelectorAll('.print-module, .print-item')].map(element => {
                const box = element.getBoundingClientRect();
                return { element, top: box.top - origin, bottom: box.bottom - origin };
            });
            const pages = this.planPages(this.measurePages(paper), height - top - bottom), file = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
            const canvas = Object.assign(document.createElement('canvas'), { width: width * scale, height: height * scale });
            let number = 0;
            for (const region of this.planCanvases(pages, scale)) {
                const image = await html2canvas(paper, { ...settings, width, height: region.height, y: this.showRegion(paper, blocks, region), windowWidth: width });
                for (const page of region.pages) {
                    if (number) file.addPage();
                    number += 1;
                    const from = Math.floor((page.top - region.top) * scale), size = Math.min(Math.floor((page.bottom - region.top) * scale), image.height) - from;
                    this.paintPage(canvas.getContext('2d'), band, image, from, size, `${number} / ${pages.length}`);
                    file.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, file.internal.pageSize.getWidth(), file.internal.pageSize.getHeight());
                }
                image.width = image.height = 0;
                progress(number, pages.length);
            }
            file.save(this.fileName(kind, 'pdf'));
        } finally {
            frame.remove();
        }
    },

    paintPage(context, band, image, from, size, place) {
        const { width, height, side, top, scale } = this.page, right = width - side;
        const text = (words, x, align) => { context.textAlign = align; context.fillText(words, x, height - 30); };
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.fillStyle = 'white';
        context.fillRect(0, 0, width * scale, height * scale);
        context.drawImage(band, side * scale, 38 * scale);
        context.drawImage(image, 0, from, image.width, size, 0, top * scale, image.width, size);
        context.scale(scale, scale);
        context.fillStyle = 'silver';
        context.fillRect(side, height - 50, right - side, 1);
        context.fillStyle = 'black';
        context.font = '13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        text(this.site, side, 'left');
        text(this.date(), width / 2, 'center');
        text(place, right, 'right');
    },

    measurePages(paper) {
        const origin = paper.getBoundingClientRect().top, box = rect => ({ top: rect.top - origin, bottom: rect.bottom - origin });
        const boxesOf = elements => elements.map(element => box(element.getBoundingClientRect())).filter(item => item.bottom > item.top);
        const elements = [...paper.querySelectorAll('*')].filter(element => !element.parentElement.closest('svg'));
        const lines = boxesOf(elements.filter(element => element.tagName === 'svg' || !element.childNodes.length));
        const texts = paper.ownerDocument.createTreeWalker(paper, NodeFilter.SHOW_TEXT), range = paper.ownerDocument.createRange();
        while (texts.nextNode()) {
            range.selectNodeContents(texts.currentNode);
            for (const rect of range.getClientRects()) lines.push(box(rect));
        }
        return {
            starts: [0, ...boxesOf([...paper.querySelectorAll('.print-new-page')]).map(item => item.top)],
            boxes: boxesOf(elements),
            lines,
            titles: boxesOf([...paper.querySelectorAll('h1, h2, h3, h4, .print-hint, .print-item > .print-row:first-child:not(:last-child)')])
        };
    },

    planPages(layout, pageHeight) {
        return layout.starts.flatMap((start, index) => {
            const next = layout.starts[index + 1] ?? Infinity;
            const end = layout.boxes.reduce((last, box) => box.top >= start && box.bottom <= next ? Math.max(last, box.bottom) : last, start);
            const pages = [];
            let top = start;
            while (end - top > pageHeight) {
                const bottom = this.findCut(layout, top, pageHeight);
                pages.push({ top, bottom });
                top = bottom;
            }
            pages.push({ top, bottom: end });
            return pages;
        });
    },

    findCut({ boxes, lines, titles }, top, pageHeight) {
        const target = top + pageHeight;
        const crossing = (list, y) => list.filter(box => box.top < y - 0.5 && box.bottom > y + 0.5).map(box => box.top);
        let cut = crossing(boxes, target).sort((a, b) => a - b).find(y => y - top >= pageHeight * 0.35) ?? target;
        for (let hits; (hits = crossing(lines, cut)).length;) cut = Math.min(...hits);
        const lastTitle = () => titles.find(title => title.top > top + 1 && title.bottom <= cut
            && !lines.some(line => line.top >= title.bottom - 1 && line.bottom <= cut));
        for (let title; (title = lastTitle());) cut = title.top;
        return Math.floor(cut > top + 1 ? cut : target);
    },

    planCanvases(pages, scale) {
        const limit = 10000;
        const canvases = [];
        pages.forEach(page => {
            const current = canvases[canvases.length - 1];
            if (current && Math.ceil(page.bottom - current.top) * scale <= limit) {
                current.pages.push(page);
                current.height = Math.ceil(page.bottom - current.top);
            } else {
                canvases.push({ top: page.top, height: Math.ceil(page.bottom - page.top), pages: [page] });
            }
        });
        return canvases;
    },

    showRegion(paper, blocks, region) {
        const origin = paper.getBoundingClientRect().top;
        let shown = null;
        blocks.forEach(block => {
            const outside = block.bottom <= region.top || block.top >= region.top + region.height;
            block.element.style.display = outside ? 'none' : '';
            if (!outside) shown = block;
        });
        return shown ? region.top + shown.element.getBoundingClientRect().top - origin - shown.top : region.top;
    }
};
