# tutor-widgets

Маленькая библиотека рисовалок для inline-виджетов в чате Claude. Самоподгружает
зависимости (KaTeX, Chart.js) с cdnjs. Раздаётся через jsdelivr прямо из GitHub.

## Подключение

```html
<div id="w"></div>
<script src="https://cdn.jsdelivr.net/gh/USER/REPO@v1/tutor-widgets.js"></script>
<script> /* вызов Tutor.* — см. ниже */ </script>
```

Замени `USER/REPO` на свои. `@v1` — git-тег версии (jsdelivr кэширует, поэтому при
правках выпускай новый тег: `git tag v2 && git push --tags`). Для разработки можно
`@main`, но он кэшируется ~12 часов.

Глобал — `window.Tutor` с тремя функциями.

## API

### Tutor.formulas(selector, list, opts?)
`list` — массив строк LaTeX или объектов `{tex, note}`.
```js
Tutor.formulas('#w', [
  {tex:"x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}", note:"Корни квадратного уравнения"}
]);
```

### Tutor.plotter(selector, cfg)
`cfg`: `xmin,xmax,ymin,ymax` (диапазон, опц.), `height` (опц.),
`params:[{name,min,max,step,value,label?}]`, и либо `f:(x,p)=>y`, либо
`funcs:[{f,color}]` для нескольких кривых, плюс `label:(p)=>string` (подпись внизу).
```js
Tutor.plotter('#w', {
  xmin:0, xmax:12, ymin:-1.15, ymax:1.15,
  params:[{name:'A',min:0.1,max:1,step:0.1,value:1},
          {name:'γ',min:0,max:0.6,step:0.1,value:0.2},
          {name:'ω',min:0.5,max:6,step:0.5,value:3}],
  f:(x,p)=>p['A']*Math.exp(-p['γ']*x)*Math.cos(p['ω']*x),
  label:p=>`x(t) = ${p['A'].toFixed(1)}·e^(−${p['γ'].toFixed(1)}t)·cos(${p['ω'].toFixed(1)}t)`
});
```

### Tutor.chart(selector, cfg)
`cfg`: `type` ('line'|'bar'|'scatter'...), `controls:[{name,min,max,step,value,label?}]` (опц.),
`series:(vals)=>числа | {labels,datasets}`, `labels` (если series вернул массив),
`x`,`yMax`,`yMin`,`yFmt:(v)=>string`,`readout:(vals)=>{label,value}`,`height`,`legend`.
```js
Tutor.chart('#w', {
  type:'bar',
  controls:[{name:'g',min:0,max:0.6,step:0.05,value:0.2,label:'Затухание γ'}],
  labels:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],
  series:v=>Array.from({length:16},(_,n)=>Math.round(100*Math.exp(-v.g*n))),
  x:'Номер колебания', yMax:100, yFmt:v=>v+'%',
  readout:v=>({label:'Амплитуда до 10% за:', value:(v.g>0?Math.ceil(Math.log(10)/v.g)+' колеб.':'∞')})
});
```

## Правила (чтобы виджеты не ломались)
- Цвета — только CSS-переменные (тёмная тема работает сама).
- Числа на экране округлять.
- Внешние ресурсы только из белого списка песочницы: cdnjs, jsdelivr, unpkg, esm.sh,
  fonts.googleapis/gstatic. Свой сервер песочница блокирует — поэтому jsdelivr+GitHub.
