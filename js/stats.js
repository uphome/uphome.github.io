(() => {
  const $ = s => document.querySelector(s)
  const clock = $('#edition')
  function tick(){
    const seconds = Math.max(0,Math.floor((Date.now()-Date.parse(clock.dateTime))/1000))
    const time = [3600,60,1].map((n,i)=>String(Math.floor(seconds/n)%(i?60:24)).padStart(2,'0'))
    clock.textContent = Math.floor(seconds/86400)+' 天 '+time.join(':')
  }
  tick()
  setInterval(tick,1000)
  const settings = $('#tracking').dataset
  const live = location.origin==='https://uphome.github.io'
  function load(src,id){
    const script=document.createElement('script')
    script.async=true
    script.src=src
    if(id) script.dataset.websiteId=id
    document.head.append(script)
  }
  const stats=$('.stats')
  const enabled=live && settings.counter==='true'
  const state=$('#traffic-state')
  const metrics=document.querySelectorAll('.metrics strong')
  const cacheKey='traffic-v1'
  const valid=values=>Array.isArray(values) && values.length===2 && values.every(v=>/^\d+$/.test(v))
  function show(values,stamp){
    if(!state) return
    values.forEach((value,i)=>{
      const cell=metrics[i+2]
      cell.textContent=Number(value).toLocaleString('en-US')
      cell.parentElement.hidden=false
      cell.previousElementSibling.textContent=['浏览次数','访客人数'][i]+(stamp?'（缓存）':'')
    })
    state.textContent=stamp?'上次更新于 '+new Date(stamp).toLocaleString('zh-CN')+'，当前显示此浏览器保存的数据。':'浏览和访客数自计数服务接入后累计。'
  }
  if(enabled){
    const counters=['site_pv','site_uv','page_pv'].map(key=>$('#busuanzi_value_'+key))
    let received=false
    if(state) setTimeout(()=>{
      if(received) return
      state.textContent='暂时无法获取访问数据，请稍后刷新。'
      try{
        const {values,stamp}=JSON.parse(localStorage.getItem(cacheKey))
        const age=Date.now()-stamp
        if(valid(values) && age>=0 && age<86400000) show(values,stamp)
      }catch{}
    },8000)
    const observer=new MutationObserver(()=>{
      const page=counters[2]
      if(page && /^\d+$/.test(page.textContent)) page.parentElement.hidden=false
      const values=counters.slice(0,2).map(el=>el.textContent)
      if(!valid(values)) return
      received=true
      counters[0].parentElement.hidden=false
      show(values)
      try{localStorage.setItem(cacheKey,JSON.stringify({values,stamp:Date.now()}))}catch{}
    })
    counters.filter(Boolean).forEach(el=>observer.observe(el,{childList:true,subtree:true,characterData:true}))
  }else if(state) state.textContent='访问统计仅在正式站点启用。'
  if(stats){
    const entries=JSON.parse(stats.dataset.notes)
    const year=$('#calendar-year')
    function draw(){
      const records=entries.filter(e=>e.date.startsWith(year.value))
      const counts=new Map()
      for(const p of records) counts.set(p.date,(counts.get(p.date)||0)+1)
      $('#year-summary').textContent=records.length+' 篇 · '+counts.size+' 个发布日'
      const start=Date.UTC(+year.value,0,1)
      const offset=(new Date(start).getUTCDay()+6)%7
      const grid=$('#calendar')
      grid.replaceChildren()
      for(let t=start,i=offset;t<Date.UTC(+year.value+1,0,1);t+=86400000,i++){
        const date=new Date(t).toISOString().slice(0,10)
        const col=Math.floor(i/7)+1
        if(date.endsWith('-01')){
          const label=document.createElement('span')
          label.style.gridArea='1 / '+col
          label.textContent=Number(date.slice(5,7))+'月'
          grid.append(label)
        }
        const cell=document.createElement('i')
        const count=counts.get(date)||0
        cell.title=date+' · '+count+' 篇'
        cell.style.gridArea=(2+i%7)+' / '+col
        if(count) cell.className=count>1?'many':'one'
        grid.append(cell)
      }
    }
    if(entries.length){
      year.onchange=draw
      draw()
      let total=0
      const points=entries.map(p=>[Date.parse(p.date),total+=p.words])
      const first=points[0][0],last=points.at(-1)[0]
      let path='M8 142'
      for(const [day,value] of points){
        path+=' H'+(8+342*(day-first)/(last-first||1))+' V'+(142-122*value/(total||1))
      }
      $('#word-chart').innerHTML=`<svg role="img" aria-label="累计字数 ${total}" viewBox="0 0 360 170">
        <path d="${path} V142 H8 Z" fill="currentColor" opacity=".09"/>
        <path d="${path}" stroke="currentColor" stroke-width="2" fill="none"/>
        <text x="350" y="14" text-anchor="end">${total.toLocaleString('en-US')}</text>
        <text x="8" y="163">${entries[0].date.slice(0,7)}</text>
        <text x="350" y="163" text-anchor="end">${entries.at(-1).date.slice(0,7)}</text></svg>`
    }
  }
  if(enabled) load('https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js')
  if(live && settings.id && settings.src.startsWith('https://')) load(settings.src,settings.id)
})()
