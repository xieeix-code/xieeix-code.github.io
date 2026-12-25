(() => {
  const modified = new Date(document.lastModified);
  if (Number.isNaN(modified.getTime())) return;
  // Asia/Shanghai is a fixed UTC+8 with no daylight saving, so a plain offset gives its calendar date.
  const date = new Date(modified.getTime() + 8 * 3600e3).toISOString().slice(0, 10);
  const header = document.querySelector('#last-modified');
  const footer = document.querySelector('#footer-last-modified');
  header.textContent = header.dateTime = footer.dateTime = date;
  footer.textContent = modified.toLocaleDateString('en-US', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: 'long', day: 'numeric'
  });
})();
