(function () {
  const links = new Map();
  document.querySelectorAll(".toc a[href^='#']").forEach((link) => links.set(link.getAttribute("href").slice(1), link));
  const headings = [...document.querySelectorAll("main h1[id], main h2[id], main h3[id], main h4[id]")].filter((heading) => links.has(heading.id));
  const details = document.querySelector(".toc details");
  if (details && window.matchMedia("(max-width: 1000px)").matches) details.open = false;
  const narrow = window.matchMedia("(max-width: 700px)");
  const sizeDiagrams = () => document.querySelectorAll(".diagram svg").forEach((svg) => {
    const natural = parseFloat(svg.dataset.natural || svg.style.maxWidth) || 0;
    svg.dataset.natural = natural;
    svg.style.width = narrow.matches && natural ? Math.min(natural, 720) + "px" : "";
    svg.style.maxWidth = narrow.matches ? "none" : natural + "px";
  });
  sizeDiagrams();
  narrow.addEventListener("change", sizeDiagrams);
  const chapters = [...document.querySelectorAll(".toc .toc-l2.foldable")];
  const openChapter = (chapter) => chapters.forEach((item) => {
    item.classList.toggle("open", item === chapter);
    item.querySelector(".toc-toggle").setAttribute("aria-expanded", String(item === chapter));
  });
  chapters.forEach((chapter) => chapter.querySelector(".toc-toggle").addEventListener("click", () => {
    openChapter(chapter.classList.contains("open") ? null : chapter);
  }));
  if (!("IntersectionObserver" in window)) return;
  let current = null;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      if (current) current.classList.remove("current");
      current = links.get(entry.target.id);
      if (current) {
        const chapter = current.closest(".toc-l2.foldable");
        if (chapter && !chapter.classList.contains("open")) openChapter(chapter);
        current.classList.add("current");
        const toc = document.querySelector(".toc");
        const box = toc.getBoundingClientRect();
        const spot = current.getBoundingClientRect();
        if (spot.top < box.top + 40 || spot.bottom > box.bottom - 40) toc.scrollTop += spot.top - box.top - box.height / 3;
      }
    });
  }, { rootMargin: "-60px 0px -75% 0px" });
  headings.forEach((heading) => observer.observe(heading));
})();
