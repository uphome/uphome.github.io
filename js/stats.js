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
  if(stats){
    const enabled=live && settings.counter==='true'
    $('#traffic-state').textContent=enabled?'访问计数加载中…':'访问统计尚未启用，浏览和访客数据暂以「—」显示。'
    const metrics=document.querySelectorAll('.metrics strong')
    for(const [i,key] of ['pv','uv'].entries()){
      const counter=$('#busuanzi_value_site_'+key)
      new MutationObserver(()=>{
        metrics[i+2].textContent=counter.textContent
        $('#traffic-state').textContent='浏览和访客数自计数服务接入后累计。'
      }).observe(counter,{childList:true,subtree:true,characterData:true})
    }
    if(enabled) setTimeout(()=>{
      if(metrics[2].textContent==='—') $('#traffic-state').textContent='访问计数暂不可用。'
    },8000)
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
  if(live && settings.counter==='true') load('https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js')
  if(live && settings.id && settings.src.startsWith('https://')) load(settings.src,settings.id)
})()
