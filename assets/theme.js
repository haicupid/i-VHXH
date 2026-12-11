try {
  const theme = localStorage.getItem('ivhxh.theme');
  document.documentElement.dataset.theme = ['dark', 'light', 'system'].includes(
    theme,
  )
    ? theme
    : 'dark';
} catch {
  document.documentElement.dataset.theme = 'dark';
}
