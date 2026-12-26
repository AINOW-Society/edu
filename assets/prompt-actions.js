(function () {
  'use strict';
  const tools=Object.freeze([
    ['chatgpt','ChatGPT','https://chatgpt.com/?q='],
    ['gemini','Gemini','https://gemini.google.com/app?prompt='],
    ['claude','Claude','https://claude.ai/new?q='],
    ['copilot','Copilot','https://copilot.microsoft.com/?q='],
    ['perplexity','Perplexity','https://www.perplexity.ai/?q=']
  ].map(([id,name,promptUrl])=>Object.freeze({id,name,promptUrl,url:promptUrl.split('?')[0]})));
  const copy={
    en:{copy:'Copy',hint:'Each button copies the text. In the AI app, paste it into the box (Ctrl+V on a computer) and send it. The answer appears there.',saved:'Saved in this browser.',choose:'Copy prompt and continue in',copyFailed:'Copy failed. Select the prompt text and copy it manually.'},
    mk:{copy:'Копирај',hint:'Секое копче го копира текстот. Во ВИ апликацијата вметнете го во полето (на компјутер со Ctrl+V) и испратете го. Таму ќе го добиете одговорот.',saved:'Зачувано во овој прелистувач.',choose:'Копирај го промптот и продолжи во',copyFailed:'Копирањето не успеа. Изберете го текстот и копирајте го рачно.'},
    sq:{copy:'Kopjo',hint:'Çdo buton e kopjon tekstin. Në aplikacionin me IA ngjiteni në fushë (në kompjuter me Ctrl+V) dhe dërgojeni. Atje e merrni përgjigjen.',saved:'U ruajt në këtë shfletues.',choose:'Kopjo promptin dhe vazhdo në',copyFailed:'Kopjimi dështoi. Zgjidhni tekstin dhe kopjojeni manualisht.'}
  };
  const ui=lang=>copy[lang]||copy.en;
  window.AINOWPromptActions=Object.freeze({tools,ui});
})();
