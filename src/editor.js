// Served only in local editing mode.
window.editPark = (park) => {
  const dialog = document.createElement('dialog')
  dialog.className = 'editor'
  dialog.innerHTML = `
    <form method="dialog"><button aria-label="Cancel">×</button></form>
    <h2></h2>
    <p>${park.photos.length} ${park.photos.length === 1 ? 'photo' : 'photos'} saved on this Mac in <code>photos/${park.id}/</code></p>
    <label for="visitMonth">Month visited (optional)</label>
    <input id="visitMonth" type="month" placeholder="YYYY-MM" min="1000-01" max="9999-12">
    <label for="shared">Google Photos album</label>
    <input id="shared" type="url" autocomplete="off" placeholder="https://photos.app.goo.gl/…">
    <p>In Google Photos, use Share → Create link. Anyone with this link can view the album.</p>
    <label for="picks">Photos for this page</label>
    <input id="picks" type="file" accept="image/*" multiple>
    <p>Saving a photo marks this park visited. The editor saves JPEG copies locally and leaves your originals alone.</p>
    <div id="proofs"></div>
    <p id="status" role="status"></p>
    <button class="action" id="saveGallery">Save gallery</button>`
  document.body.append(dialog)
  const find = s => dialog.querySelector(s)
  const link = find('#shared'), files = find('#picks'), save = find('#saveGallery')
  const status = find('#status'), previews = find('#proofs')
  find('h2').textContent = park.name
  link.value = park.album || ''
  const month = find('#visitMonth')
  month.value = localVisitMonths[park.id] || ''
  const clear = () => {
    for (const img of previews.querySelectorAll('img')) URL.revokeObjectURL(img.src)
    previews.replaceChildren()
  }
  files.onchange = () => {
    clear()
    status.textContent = ''
    for(const file of files.files) {
      const img = new Image()
      img.src = URL.createObjectURL(file)
      img.alt = file.name
      previews.append(img)
    }
  }
  dialog.onclose = () => {clear();dialog.remove()}
  save.onclick = async () => {
    if(!month.reportValidity() || !link.reportValidity())return
    const photos = []
    save.disabled = month.disabled = link.disabled = files.disabled = find('form button').disabled = true
    dialog.oncancel = e => e.preventDefault()
    try {
      let size = 0
      for(const img of previews.children) {
        status.textContent = 'Preparing photo '+(photos.length+1)+' of '+previews.children.length+'…'
        await img.decode().catch(()=>{throw Error('Could not read '+img.alt+'. Try a JPEG or PNG copy.')})
        const canvas = document.createElement('canvas')
        const scale = Math.min(1,2048 / Math.max(img.naturalWidth,img.naturalHeight))
        canvas.width = Math.round(img.naturalWidth*scale)
        canvas.height = Math.round(img.naturalHeight*scale)
        const context = canvas.getContext('2d')
        context.fillStyle = 'white'
        context.fillRect(0,0,canvas.width,canvas.height)
        context.drawImage(img,0,0,canvas.width,canvas.height)
        const jpeg = canvas.toDataURL('image/jpeg',.84).split(',')[1]
        size += jpeg.length
        if(size > 31*1024*1024) throw Error('Choose fewer photos for this batch.')
        photos.push(jpeg)
        canvas.width=canvas.height=0
      }
      status.textContent = 'Saving…'
      const response = await fetch('/edit/'+park.id,{
        method:'POST', headers:{'Content-Type':'application/json','X-Park-Editor':'1'},
        body:JSON.stringify({link:link.value,visitMonth:month.value,photos})
      })
      if (!response.ok) throw Error((await response.text()) || 'Could not save this gallery.')
      location.reload()
    }catch(error) {
      status.textContent = error.message
      save.disabled = month.disabled = link.disabled = files.disabled = find('form button').disabled = false
      dialog.oncancel = null
    }
  }
  dialog.showModal()
}
