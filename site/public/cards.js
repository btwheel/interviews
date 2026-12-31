// The words of a guide as a two column CSV, which card apps import as front and back.
const cell = (text) => `"${text.trim().replaceAll('"', '""')}"`
for (const button of document.querySelectorAll('[data-cards]')) {
  button.hidden = false
  button.addEventListener('click', () => {
    const rows = [...button.closest('section').querySelectorAll('.words > div')].map((row) =>
      [...row.children].map((part) => cell(part.textContent)).join(','),
    )
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([`${rows.join('\r\n')}\r\n`], { type: 'text/csv;charset=utf-8' }))
    link.download = `${button.dataset.cards}.csv`
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10000)
  })
}
