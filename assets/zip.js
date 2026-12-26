window.AINOWZip = (() => {
    const table = Array.from({ length: 256 }, (_, byte) => {
        let value = byte;
        for (let bit = 0; bit < 8; bit++) value = value >>> 1 ^ (value & 1 ? 0xedb88320 : 0);
        return value >>> 0;
    });
    const checksum = bytes => (bytes.reduce((sum, byte) => sum >>> 8 ^ table[(sum ^ byte) & 255], ~0) ^ ~0) >>> 0;

    return files => {
        const encode = text => new TextEncoder().encode(text), number = (value, size) => Array.from({ length: size }, (_, place) => value >>> place * 8 & 255);
        const content = [], index = [];
        let place = 0;
        for (const [name, value] of Object.entries(files)) {
            const title = encode(name), bytes = typeof value === 'string' ? encode(value) : value;
            const facts = [...number(20, 2), ...number(0x800, 2), ...number(0, 2), ...number(0, 2), ...number(33, 2), ...number(checksum(bytes), 4), ...number(bytes.length, 4), ...number(bytes.length, 4), ...number(title.length, 2), ...number(0, 2)];
            content.push(Uint8Array.from([...number(0x04034b50, 4), ...facts]), title, bytes);
            index.push(Uint8Array.from([...number(0x02014b50, 4), ...number(20, 2), ...facts, ...number(0, 2), ...number(0, 2), ...number(0, 2), ...number(0, 4), ...number(place, 4)]), title);
            place += 30 + title.length + bytes.length;
        }
        const length = index.reduce((sum, part) => sum + part.length, 0), amount = Object.keys(files).length;
        const all = [...content, ...index, Uint8Array.from([...number(0x06054b50, 4), ...number(0, 4), ...number(amount, 2), ...number(amount, 2), ...number(length, 4), ...number(place, 4), ...number(0, 2)])];
        const file = new Uint8Array(place + length + 22);
        all.reduce((offset, part) => { file.set(part, offset); return offset + part.length; }, 0);
        return file;
    };
})();
