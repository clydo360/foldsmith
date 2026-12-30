const get = id => document.getElementById(id)
const twist = get('twist')
function draw(){
  let shapes = '<defs><linearGradient id="paper" x2="1" y2="1"><stop stop-color="#ffb276"/><stop offset=".32" stop-color="#ff5919"/><stop offset=".62" stop-color="#fa3807"/><stop offset="1" stop-color="#9c1901"/></linearGradient></defs>'
  for(let n=0;n<=54;n++){
    const t=n/54
    shapes+='<g transform="translate('+(t*160-80)+' '+(90-t*180)+') scale(1 .86) rotate('+(-35+t*twist.value)+')"><path d="M-150 -150H150V150H-150Z M-81 -81H81V81H-81Z" fill-rule="evenodd" fill="url(#paper)" stroke="#831c02" stroke-width="1.25"/><path d="M-150 150V-150H150" fill="none" stroke="#ffbd87" stroke-width=".85"/></g>'
  }
  get('sculpture').innerHTML=shapes
  document.querySelector('output').value=twist.value+'°'
}
twist.oninput=draw
draw()
get('command').append(document.querySelector('.copy').cloneNode(true))
let timer
for(const btn of document.querySelectorAll('[data-copy]')){
  btn.onclick=async()=>{
    const status=document.querySelector('[role=status]')
    try{
      await navigator.clipboard.writeText(btn.firstElementChild.textContent)
      status.textContent='Copied to clipboard'
    }catch{
      const range=document.createRange()
      range.selectNodeContents(btn.firstElementChild)
      window.getSelection().removeAllRanges()
      window.getSelection().addRange(range)
      status.textContent='Selected. Press Ctrl or ⌘ + C to copy.'
    }
    clearTimeout(timer)
    timer=setTimeout(()=>status.textContent='',2600)
  }
}
const sample=get('sample'), width=get('width'), italic=get('italic')
const measure=document.createElement('canvas').getContext('2d')
function fit(){
  measure.font='bold 100px Arial'
  const length=measure.measureText(sample.value).width
  sample.style.fontSize=Math.min(sample.clientWidth*.2,85*sample.clientWidth/Math.max(length,1))+'px'
  sample.style.transform='scaleX('+width.value/100+')'
}
sample.oninput=width.oninput=window.onresize=fit
italic.onclick=()=>{
  const active=italic.getAttribute('aria-pressed')==='true'
  italic.setAttribute('aria-pressed',String(!active))
  sample.style.fontStyle=active?'normal':'italic'
}
get('reset').onclick=()=>{
  sample.value=sample.defaultValue
  width.value=width.defaultValue
  if(italic.getAttribute('aria-pressed')==='true')italic.click()
  fit()
}
fit()
