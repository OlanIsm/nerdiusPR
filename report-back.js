const back = document.querySelector(".report-back, [data-report-back]");
if (back && document.referrer) {
  const previous = new URL(document.referrer);
  const fallback = new URL(back.href);
  const pagePath = (url) => url.pathname.replace(/\/index\.html$/, "/");
  if (previous.origin === fallback.origin && pagePath(previous) === pagePath(fallback)) {
    back.addEventListener("click", (event) => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.back();
    });
  }
}
