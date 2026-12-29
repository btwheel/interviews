// navigator.clipboard exists only on https and localhost. The copy command also works on a plain http address.
export async function copyFrom(button) {
  const code = button.parentElement.querySelector('code')
  let done = false
  if (navigator.clipboard)
    done = await navigator.clipboard.writeText(code.textContent).then(
      () => true,
      () => false,
    )
  if (!done) {
    getSelection().selectAllChildren(code)
    done = document.execCommand('copy')
    if (done) getSelection().removeAllRanges()
  }
  button.textContent = done ? button.dataset.done : button.dataset.fail
}
