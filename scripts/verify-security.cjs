const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

function reader(chapters, questions) {
  const elements = {};
  const element = id => ({innerHTML: '', textContent: '', addEventListener() {}, focus() {}, querySelector: selector => elements[id + ' ' + selector] ||= element(id + ' ' + selector)});
  const context = {
    URL, URLSearchParams, Intl, addEventListener() {},
    localStorage: {getItem: () => null, setItem() {}},
    location: {protocol: 'file:', href: 'file:///edu/index.html', search: '', hash: ''},
    document: {currentScript: {src: 'file:///assets/platform.js'}, documentElement: {lang: 'en'}, addEventListener() {}, querySelector: () => null, getElementById: id => elements[id] ||= element(id)},
    I18n: {lang: 'en', t: () => '<svg onload="alert(1)"> & text'},
    DOCS_DATA: chapters,
    QUIZ_DATA: questions
  };
  context.window = context;
  vm.createContext(context);
  for (const file of ['assets/platform.js', 'assets/platform-navigation.js', 'assets/prompt-text.js', 'assets/prompt-actions.js', 'assets/ui.js', 'edu/views/guide.js', 'edu/js/engine.js', 'edu/js/app.js']) vm.runInContext(read(file), context, {filename: file});
  vm.runInContext(read('edu/js/router.js') + ';this.reader = Router;', context);
  return {elements, answer: value => context.GuideView.answer(value), show: (...place) => { context.reader.show(...place); return elements['view-guide'].innerHTML; }, menu: id => context.reader.menu(id)};
}

for (const [name, chapter] of [['history timeline', 'history'], ['applications', 'applications'], ['reading page', 'literacy']]) {
  test('the ' + name + ' escapes titles, translations and questions and never decodes escaped text', () => {
    const title = '<b>Unsafe heading</b><img src=x onerror="alert(1)">', content = '<p>&lt;img src=x onerror="alert(1)"&gt; &amp; &lt;script&gt;alert(2)&lt;/script&gt;</p>';
    const question = {id: 'Q-1', question: title, options: ['<script>alert(3)</script>', '<i>second</i>'], why: title};
    const guide = reader([{id: chapter, title, text: title, items: [{id: 'health', title, content}, {id: 'later', title, content}]}], {[chapter]: [question]});
    for (const html of [guide.show(), guide.show(chapter), guide.show(chapter, 'later'), guide.menu(chapter)]) {
      assert.ok(html.includes('&lt;b&gt;Unsafe heading&lt;/b&gt;&lt;img src=x onerror=&quot;alert(1)&quot;&gt;'));
      assert.ok(html.includes('&lt;svg onload=&quot;alert(1)&quot;&gt; &amp; text'));
      assert.doesNotMatch(html, /<img\b|<script\b|<svg onload=|<b>Unsafe heading|<i>second/i);
    }
    const page = guide.show(chapter, 'later');
    assert.ok(page.includes(content));
    assert.ok(page.includes('&lt;script&gt;alert(3)&lt;/script&gt;'));
    guide.answer('Q-1:1');
    const answered = guide.elements['question-Q-1 .ainow-choices'].outerHTML;
    assert.ok(answered.includes('&lt;i&gt;second&lt;/i&gt;'));
    assert.doesNotMatch(answered, /<script\b|<i>second/i);
    assert.ok(guide.elements['question-Q-1 [role=status]'].textContent.includes(title));
    assert.equal(guide.elements['question-Q-1 [role=status]'].innerHTML, '');
  });
}

test('Business entry pages leave console warnings intact', () => {
  for (const name of ['index', 'agents', 'builder', 'playbooks']) {
    const html = read('biz/' + name + '.html');
    assert.doesNotMatch(html, /console\.warn\s*=/);
  }
});
