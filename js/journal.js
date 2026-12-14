(() => {
  const $ = selector => document.querySelector(selector)
  const search = $('#site-query')
  search?.focus()
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase()==='k') {
      e.preventDefault()
      if (search) search.focus()
      else location.assign('/search/')
    }
  })
  const subjects = $('.subjects')
  if (subjects) {
    const select = $('#topic')
    subjects.hidden = false
    subjects.onclick = e => {
      if (!e.target.matches('button')) return
      select.value = select.value === e.target.textContent ? '' : e.target.textContent
      select.dispatchEvent(new Event('change'))
    }
    const sync = () => {
      for (const b of subjects.children) b.setAttribute('aria-pressed', String(b.textContent === select.value))
    }
    select.addEventListener('change', sync)
    sync()
    select.hidden = true
    $('.filters').style.gridTemplateColumns='auto minmax(0,1fr)'
  }
  if (!$('.post')) return
  const focus = $('#focus')
  focus.hidden = false
  focus.onclick = () => {
    const active = document.body.classList.toggle('focused')
    focus.setAttribute('aria-pressed', String(active))
    focus.textContent = active ? '退出专注' : '专注阅读'
  }
  const headings = [...document.querySelectorAll('.markdown-body :is(h1,h2,h3,h4)')]
  const minimum = Math.min(...headings.map(h=>Number(h.tagName[1])))
  const nav = $('.outline nav')
  const inline = $('.inline-nav')
  const links = headings.map((h,i)=>{
    if (!h.id || document.getElementById(h.id)!==h) h.id='section-'+i
    const a = document.createElement('a')
    a.href='#'+encodeURIComponent(h.id)
    a.textContent=h.textContent.trim()
    a.style.setProperty('--depth',h.tagName[1]-minimum)
    nav.append(a)
    inline.append(a.cloneNode(true))
    return a
  })
  inline.hidden = !links.length
  if(!links.length) $('.outline strong').hidden=true
  let current
  function update(){
    const max = document.documentElement.scrollHeight-innerHeight
    $('#progress').style.transform='scaleX('+(max>0?Math.min(1,scrollY/max):0)+')'
    const i = max>0 && scrollY>=max-1 ? links.length-1 : headings.findLastIndex(h=>h.getBoundingClientRect().top<=90)
    if(i===current) return
    links[current]?.removeAttribute('aria-current')
    links[i]?.setAttribute('aria-current','location')
    current=i
    if(links[i]){
      const rail=$('.outline')
      rail.scrollTop=links[i].offsetTop-rail.clientHeight/2
    }
  }
  addEventListener('scroll',update,{passive:true})
  new ResizeObserver(update).observe(document.body)
  update()
  const viewer=$('#viewer')
  viewer.onclick=()=>viewer.close()
  for(const img of document.querySelectorAll('.markdown-body img')){
    if(img.closest('a')) continue
    img.tabIndex=0
    img.setAttribute('role','button')
    img.setAttribute('aria-label','放大图片 '+img.alt)
    img.onclick=()=>{
      const large=viewer.querySelector('img')
      large.src=img.currentSrc || img.src
      large.alt=img.alt
      viewer.showModal()
    }
    img.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();img.click()}
    }
  }
  for(const block of document.querySelectorAll('.markdown-body figure.highlight, .markdown-body pre')){
    if(block.matches('pre') && block.closest('figure')) continue
    const code=block.querySelector('.code pre,code')||block
    const tools=document.createElement('div')
    tools.className='code-tools'
    tools.textContent=(block.classList[1]||code.className||'code').replace(/^language-/,'')
    const copy=document.createElement('button')
    copy.textContent='复制代码'
    copy.onclick=async()=>{
      try{
        await navigator.clipboard.writeText(code.innerText)
        copy.textContent='已复制'
      }catch{
        const range=document.createRange()
        range.selectNodeContents(code)
        getSelection().removeAllRanges()
        getSelection().addRange(range)
        copy.textContent='已选中，请手动复制'
      }
      setTimeout(()=>copy.textContent='复制代码',2000)
    }
    tools.append(copy)
    block.before(tools)
  }
})()
