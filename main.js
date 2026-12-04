// โหลดข้อมูลอุปกรณ์จาก public/data.json
// CP3: เปิด DevTools แท็บ Network แล้วหา request ของไฟล์นี้
const response = await fetch('/data.json')
const items = await response.json()

const summaryEl = document.querySelector('#summary')
const listEl = document.querySelector('#equipment-list')
const totalEl = document.querySelector('#stat-total')
const availableEl = document.querySelector('#stat-available')
const borrowedEl = document.querySelector('#stat-borrowed')
const searchInput = document.querySelector('#search-input')
const filterButtons = [...document.querySelectorAll('.filter-btn')]
const emptyStateEl = document.querySelector('#empty-state')

let activeFilter = 'all'
let searchQuery = ''

function getEquipmentIconSvg(name) {
  const lower = String(name).toLowerCase()

  if (lower.includes('กล้อง') && !lower.includes('ขาตั้ง')) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3.5"/></svg>'
  }
  if (lower.includes('โปรเจกเตอร์')) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="10" rx="2"/><circle cx="16" cy="12" r="2.5"/><path d="M6 12h4"/><path d="M7 17v2"/><path d="M17 17v2"/></svg>'
  }
  if (lower.includes('ไมโครโฟน')) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v5"/><path d="M8 22h8"/></svg>'
  }
  if (lower.includes('ขาตั้ง')) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v6"/><path d="M8 6h8"/><path d="m12 9-6 12"/><path d="m12 9 6 12"/><path d="M12 9v12"/></svg>'
  }
  if (lower.includes('ลำโพง')) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="14" r="4"/><circle cx="12" cy="6.5" r="1"/></svg>'
  }
  if (lower.includes('แท็บเล็ต')) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M12 18h.01"/></svg>'
  }

  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>'
}

function updateStats() {
  const totalCount = items.length
  const availableCount = items.filter((item) => item.available).length
  const borrowedCount = totalCount - availableCount

  if (summaryEl) {
    summaryEl.textContent = `มีอุปกรณ์ ${totalCount} รายการ`
  }
  if (totalEl) {
    totalEl.textContent = String(totalCount)
  }
  if (availableEl) {
    availableEl.textContent = String(availableCount)
  }
  if (borrowedEl) {
    borrowedEl.textContent = String(borrowedCount)
  }
}

function createEquipmentCard(item, index) {
  const li = document.createElement('li')
  li.className = 'equipment-card'
  li.style.setProperty('--item-index', String(index))

  const topRow = document.createElement('div')
  topRow.className = 'equipment-card-top'

  const identity = document.createElement('div')
  identity.className = 'equipment-identity'

  const iconBox = document.createElement('div')
  iconBox.className = 'equipment-icon'
  iconBox.innerHTML = getEquipmentIconSvg(item.name)

  const meta = document.createElement('div')
  meta.className = 'equipment-meta'

  const nameEl = document.createElement('span')
  nameEl.className = 'equipment-name'
  nameEl.textContent = item.name

  const idEl = document.createElement('span')
  idEl.className = 'equipment-id'
  idEl.textContent = `รหัส #${String(item.id).padStart(2, '0')}`

  meta.append(nameEl, idEl)
  identity.append(iconBox, meta)

  const statusBadge = document.createElement('span')
  statusBadge.className = `status-badge ${item.available ? 'status-badge--available' : 'status-badge--borrowed'}`

  const statusDot = document.createElement('span')
  statusDot.className = 'status-dot'
  statusDot.setAttribute('aria-hidden', 'true')

  const statusText = document.createElement('span')
  statusText.textContent = item.available ? 'ว่าง' : 'ถูกยืม'

  statusBadge.append(statusDot, statusText)
  topRow.append(identity, statusBadge)

  const footer = document.createElement('div')
  footer.className = 'equipment-card-footer'

  const note = document.createElement('span')
  note.className = 'availability-note'
  note.textContent = item.available ? 'พร้อมเบิกใช้งาน' : 'กำลังอยู่ระหว่างการใช้งาน'

  const actionBtn = document.createElement('button')
  actionBtn.type = 'button'
  actionBtn.className = `toggle-btn ${item.available ? 'toggle-btn--borrow' : 'toggle-btn--return'}`
  actionBtn.textContent = item.available ? 'ยืมอุปกรณ์' : 'ทำรายการคืน'
  actionBtn.addEventListener('click', () => {
    item.available = !item.available
    render()
  })

  footer.append(note, actionBtn)
  li.append(topRow, footer)

  return li
}

function getFilteredItems() {
  return items.filter((item) => {
    const matchesFilter =
      activeFilter === 'all' ||
      (activeFilter === 'available' && item.available) ||
      (activeFilter === 'borrowed' && !item.available)

    const matchesSearch = item.name.toLowerCase().includes(searchQuery.trim().toLowerCase())

    return matchesFilter && matchesSearch
  })
}

function render() {
  updateStats()

  if (!listEl) return

  const filtered = getFilteredItems()
  listEl.replaceChildren(...filtered.map((item, index) => createEquipmentCard(item, index)))

  if (emptyStateEl) {
    emptyStateEl.hidden = filtered.length > 0
  }
}

if (searchInput) {
  searchInput.addEventListener('input', (event) => {
    searchQuery = event.target.value
    render()
  })
}

for (const button of filterButtons) {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter || 'all'
    for (const btn of filterButtons) {
      btn.classList.toggle('is-active', btn === button)
    }
    render()
  })
}

// CP5: แสดงอุปกรณ์แต่ละชิ้นใน <ul id="equipment-list"> พร้อมคำว่า "ว่าง" หรือ "ถูกยืม"
render()
