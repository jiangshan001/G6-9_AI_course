(function () {
  const catalog = Array.isArray(globalThis.UCHARM_SITE_CATALOG) ? globalThis.UCHARM_SITE_CATALOG : [];
  const curation = globalThis.UCHARM_SITE_CURATION || {};
  const lessons = Array.isArray(curation.lessons) ? curation.lessons : [];
  const lessonMap = new Map(lessons.map((lesson) => [lesson.id, lesson]));
  const resourceByPath = new Map(catalog.map((resource) => [resource.path, resource]));
  const markdownPreviewCache = new Map();

  const state = {
    selectedLessonId: lessons[0] ? lessons[0].id : null,
    search: "",
    section: "all",
    kind: "all",
    language: "all",
    purpose: "all",
    showMaintenance: false,
    activeMarkdownPath: null,
    activeMarkdownAnchor: "",
    lastFocusedElement: null,
  };

  const dom = {
    repoSummary: document.getElementById("repoSummary"),
    overviewStats: document.getElementById("overviewStats"),
    overviewLinks: document.getElementById("overviewLinks"),
    teacherStart: document.getElementById("teacherStart"),
    resourceZones: document.getElementById("resourceZones"),
    lessonRoute: document.getElementById("lessonRoute"),
    lessonDetail: document.getElementById("lessonDetail"),
    searchInput: document.getElementById("searchInput"),
    sectionFilter: document.getElementById("sectionFilter"),
    kindFilter: document.getElementById("kindFilter"),
    languageFilter: document.getElementById("languageFilter"),
    purposeFilter: document.getElementById("purposeFilter"),
    maintenanceToggle: document.getElementById("maintenanceToggle"),
    resetFilters: document.getElementById("resetFilters"),
    librarySummary: document.getElementById("librarySummary"),
    resourceResults: document.getElementById("resourceResults"),
    markdownOverlay: document.getElementById("markdownOverlay"),
    markdownTitle: document.getElementById("markdownTitle"),
    markdownMeta: document.getElementById("markdownMeta"),
    markdownBadges: document.getElementById("markdownBadges"),
    markdownToc: document.getElementById("markdownToc"),
    markdownContent: document.getElementById("markdownContent"),
    markdownScroll: document.querySelector(".markdown-reader__scroll"),
    markdownOpenRaw: document.getElementById("markdownOpenRaw"),
    markdownClose: document.getElementById("markdownClose"),
  };

  const sectionLabels = {
    overview: "仓库总览",
    "common-assets": "公共素材库",
    references: "公共文献与资料",
    environment: "环境配置",
    course: "课程资料",
  };

  const kindLabels = {
    pdf: "PDF",
    markdown: "Markdown",
    notebook: "Notebook",
    csv: "CSV",
    image: "图片",
    script: "脚本",
    tex: "TeX",
    bib: "BibTeX",
    yaml: "YAML",
    font: "字体",
    text: "Text",
    other: "文件",
  };

  const languageLabels = {
    zh: "中文",
    en: "英文",
    shared: "通用",
  };

  const purposeOrder = ["教师备课", "课堂使用", "学生实践", "资料来源", "维护记录"];
  const primaryPurposes = ["教师备课", "课堂使用", "学生实践"];

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function pathToHref(relativePath) {
    return `../${relativePath.split("/").map(encodeURIComponent).join("/")}`;
  }

  function getHash() {
    return decodeURIComponent(location.hash.replace(/^#/, ""));
  }

  function openLesson(lessonId) {
    if (!lessonMap.has(lessonId)) {
      return;
    }

    if (getHash() === lessonId) {
      state.selectedLessonId = lessonId;
      renderLessonRoute();
      renderLessonDetail();
      dom.lessonDetail.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    location.hash = lessonId;
  }

  function statusClass(tone) {
    if (tone === "warning") {
      return "status-pill status-pill--warning";
    }

    if (tone === "neutral") {
      return "status-pill status-pill--neutral";
    }

    return "status-pill";
  }

  function getSectionCount(sectionId) {
    return catalog.filter((item) => item.section === sectionId).length;
  }

  function getVisibleCatalog() {
    return catalog.filter((item) => {
      if (state.showMaintenance) {
        return true;
      }

      return item.visibility !== "maintenance" && item.visibility !== "archived";
    });
  }

  function getSortedResources(resources) {
    return [...resources].sort((left, right) => {
      const lessonOrder = (left.lessonIndex ?? 99) - (right.lessonIndex ?? 99);
      if (lessonOrder !== 0) {
        return lessonOrder;
      }

      const sectionOrder = left.section.localeCompare(right.section, "zh-CN");
      if (sectionOrder !== 0) {
        return sectionOrder;
      }

      const purposeOrderDelta = purposeOrder.indexOf(left.purpose) - purposeOrder.indexOf(right.purpose);
      if (purposeOrderDelta !== 0) {
        return purposeOrderDelta;
      }

      return left.title.localeCompare(right.title, "zh-CN");
    });
  }

  function getLessonResources(lessonId) {
    return getSortedResources(catalog.filter((item) => item.lesson === lessonId));
  }

  function getResourceLinkAttributes(resourcePath) {
    const resource = resourceByPath.get(resourcePath);
    const targetAttrs = resource?.kind === "markdown" ? "" : ` target="_blank" rel="noreferrer"`;
    return `href="${pathToHref(resourcePath)}" data-resource-path="${escapeHtml(resourcePath)}"${targetAttrs}`;
  }

  function renderPreviewBadge(resource) {
    if (resource?.kind !== "markdown") {
      return "";
    }

    return `<span class="badge badge--preview">站内预览</span>`;
  }

  function normalizeRepoPath(value) {
    const segments = String(value || "").split("/");
    const stack = [];

    segments.forEach((segment) => {
      if (!segment || segment === ".") {
        return;
      }

      if (segment === "..") {
        if (stack.length) {
          stack.pop();
        }
        return;
      }

      stack.push(segment);
    });

    return stack.join("/");
  }

  function getRepoDirname(resourcePath) {
    const lastSlash = resourcePath.lastIndexOf("/");
    return lastSlash === -1 ? "" : resourcePath.slice(0, lastSlash);
  }

  function resolveRepoPath(basePath, targetPath) {
    if (!targetPath) {
      return normalizeRepoPath(basePath);
    }

    if (targetPath.startsWith("/")) {
      return normalizeRepoPath(targetPath.slice(1));
    }

    const baseDir = getRepoDirname(basePath);
    return normalizeRepoPath(baseDir ? `${baseDir}/${targetPath}` : targetPath);
  }

  function parseLinkDestination(rawDestination) {
    const trimmed = String(rawDestination || "").trim();

    if (!trimmed) {
      return "";
    }

    if (trimmed.startsWith("<") && trimmed.endsWith(">")) {
      return trimmed.slice(1, -1).trim();
    }

    const withTitleMatch = trimmed.match(/^(.*?)(?:\s+["'][^"']*["'])$/);
    return withTitleMatch ? withTitleMatch[1].trim() : trimmed;
  }

  function isExternalTarget(target) {
    return /^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(target) || /^(?:mailto|tel):/i.test(target);
  }

  function resolveResourceTarget(rawTarget, basePath) {
    const cleanedTarget = parseLinkDestination(rawTarget);

    if (!cleanedTarget) {
      return { href: "#", resourcePath: null, anchor: "", markdown: false, external: false, sameDocument: false };
    }

    if (/^javascript:/i.test(cleanedTarget)) {
      return { href: "#", resourcePath: null, anchor: "", markdown: false, external: false, sameDocument: false };
    }

    if (cleanedTarget.startsWith("#")) {
      return {
        href: cleanedTarget,
        resourcePath: basePath,
        anchor: cleanedTarget.slice(1),
        markdown: true,
        external: false,
        sameDocument: true,
      };
    }

    if (isExternalTarget(cleanedTarget)) {
      return {
        href: cleanedTarget,
        resourcePath: null,
        anchor: "",
        markdown: false,
        external: true,
        sameDocument: false,
      };
    }

    const hashIndex = cleanedTarget.indexOf("#");
    const queryIndex = cleanedTarget.indexOf("?");

    let pathPart = cleanedTarget;
    let hashPart = "";
    let queryPart = "";

    if (queryIndex !== -1 && (hashIndex === -1 || queryIndex < hashIndex)) {
      pathPart = cleanedTarget.slice(0, queryIndex);
      queryPart = cleanedTarget.slice(queryIndex, hashIndex === -1 ? cleanedTarget.length : hashIndex);
      hashPart = hashIndex === -1 ? "" : cleanedTarget.slice(hashIndex + 1);
    } else if (hashIndex !== -1) {
      pathPart = cleanedTarget.slice(0, hashIndex);
      hashPart = cleanedTarget.slice(hashIndex + 1);
    }

    let resolvedPath = resolveRepoPath(basePath, pathPart || "");
    const candidates = [];
    if (resolvedPath) {
      candidates.push(resolvedPath);
      const trimmedPath = resolvedPath.replace(/\/+$/, "");
      if (trimmedPath && trimmedPath !== resolvedPath) {
        candidates.push(trimmedPath);
      }
      if (trimmedPath && !/\.[^/]+$/.test(trimmedPath)) {
        candidates.push(`${trimmedPath}/README.md`);
      }
    }

    const matchedPath = candidates.find((candidate) => resourceByPath.has(candidate)) || resolvedPath;
    const matchedResource = resourceByPath.get(matchedPath);
    const href = matchedPath ? `${pathToHref(matchedPath)}${queryPart}${hashPart ? `#${hashPart}` : ""}` : "#";

    return {
      href,
      resourcePath: matchedResource ? matchedPath : matchedPath || null,
      anchor: hashPart,
      markdown: matchedResource?.kind === "markdown",
      external: false,
      sameDocument: matchedResource?.kind === "markdown" && matchedPath === basePath && Boolean(hashPart),
    };
  }

  function stripMarkdownSyntax(value) {
    return String(value || "")
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, "$1")
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
      .replace(/[`*_~>#]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function slugifyHeading(text, usedIds) {
    const base = stripMarkdownSyntax(text)
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\p{Letter}\p{Number}\s-]/gu, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") || "section";

    let slug = base;
    let suffix = 1;

    while (usedIds.has(slug)) {
      slug = `${base}-${suffix}`;
      suffix += 1;
    }

    usedIds.add(slug);
    return slug;
  }

  function renderInline(text, basePath, options = {}) {
    const placeholders = [];

    function stash(html) {
      const token = `\u0000${placeholders.length}\u0000`;
      placeholders.push(html);
      return token;
    }

    function restore(output) {
      return output.replace(/\u0000(\d+)\u0000/g, (_, index) => placeholders[Number(index)] || "");
    }

    let output = String(text || "");

    output = output.replace(/`([^`]+)`/g, (_, code) => stash(`<code>${escapeHtml(code)}</code>`));

    if (!options.disableLinks) {
      output = output.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, destination) => {
        const resolved = resolveResourceTarget(destination, basePath);
        return stash(
          `<img src="${escapeHtml(resolved.href)}" alt="${escapeHtml(alt)}" loading="lazy">`
        );
      });

      output = output.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, destination) => {
        const resolved = resolveResourceTarget(destination, basePath);
        const labelHtml = renderInline(label, basePath, { disableLinks: true });

        if (resolved.sameDocument && resolved.anchor) {
          return stash(
            `<a href="${escapeHtml(resolved.href)}" data-markdown-scroll="${escapeHtml(resolved.anchor)}">${labelHtml}</a>`
          );
        }

        if (resolved.markdown && resolved.resourcePath) {
          const anchorAttr = resolved.anchor ? ` data-markdown-anchor="${escapeHtml(resolved.anchor)}"` : "";
          return stash(
            `<a href="${escapeHtml(resolved.href)}" data-resource-path="${escapeHtml(resolved.resourcePath)}"${anchorAttr}>${labelHtml}</a>`
          );
        }

        if (resolved.external) {
          return stash(
            `<a href="${escapeHtml(resolved.href)}" target="_blank" rel="noreferrer">${labelHtml}</a>`
          );
        }

        if (resolved.resourcePath) {
          return stash(
            `<a href="${escapeHtml(resolved.href)}" target="_blank" rel="noreferrer">${labelHtml}</a>`
          );
        }

        return stash(`<span>${labelHtml}</span>`);
      });

      output = output.replace(/<((?:https?:\/\/|mailto:)[^>]+)>/g, (_, url) => {
        return stash(
          `<a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(url)}</a>`
        );
      });
    }

    output = escapeHtml(output);
    output = output.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    output = output.replace(/__([^_]+)__/g, "<strong>$1</strong>");
    output = output.replace(/~~([^~]+)~~/g, "<del>$1</del>");
    output = output.replace(/(^|[^\*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");
    output = output.replace(/(^|[^_])_([^_]+)_(?!_)/g, "$1<em>$2</em>");
    output = output.replace(/ {2,}\n/g, "<br>");
    output = output.replace(/\n/g, " ");

    return restore(output);
  }

  function parseTableCells(line) {
    let trimmed = line.trim();

    if (trimmed.startsWith("|")) {
      trimmed = trimmed.slice(1);
    }

    if (trimmed.endsWith("|")) {
      trimmed = trimmed.slice(0, -1);
    }

    return trimmed.split("|").map((cell) => cell.trim());
  }

  function isTableSeparator(line) {
    return /^\s*\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?\s*$/.test(line);
  }

  function getTableAlignment(cell) {
    const trimmed = cell.trim();

    if (trimmed.startsWith(":") && trimmed.endsWith(":")) {
      return "center";
    }

    if (trimmed.endsWith(":")) {
      return "right";
    }

    return "left";
  }

  function renderTable(lines, startIndex, resourcePath) {
    const headerCells = parseTableCells(lines[startIndex]);
    const alignments = parseTableCells(lines[startIndex + 1]).map(getTableAlignment);
    const bodyRows = [];
    let index = startIndex + 2;

    while (index < lines.length) {
      const line = lines[index];
      if (!line.trim() || !line.includes("|")) {
        break;
      }

      bodyRows.push(parseTableCells(line));
      index += 1;
    }

    const headerHtml = headerCells
      .map((cell, cellIndex) => {
        const align = alignments[cellIndex] || "left";
        return `<th style="text-align:${align};">${renderInline(cell, resourcePath)}</th>`;
      })
      .join("");

    const bodyHtml = bodyRows
      .map((row) => {
        const cells = headerCells.map((_, cellIndex) => {
          const align = alignments[cellIndex] || "left";
          return `<td style="text-align:${align};">${renderInline(row[cellIndex] || "", resourcePath)}</td>`;
        });
        return `<tr>${cells.join("")}</tr>`;
      })
      .join("");

    return {
      html: `
        <div class="markdown-table">
          <table>
            <thead><tr>${headerHtml}</tr></thead>
            <tbody>${bodyHtml}</tbody>
          </table>
        </div>
      `,
      nextIndex: index,
    };
  }

  function isListStart(line) {
    return /^\s*(?:[-*+]|\d+\.)\s+/.test(line);
  }

  function collectListBlock(lines, startIndex) {
    const ordered = /^\s*\d+\./.test(lines[startIndex]);
    const sameTypePattern = ordered ? /^\s*\d+\.\s+(.*)$/ : /^\s*[-*+]\s+(.*)$/;
    const anyListPattern = /^\s*(?:[-*+]|\d+\.)\s+(.*)$/;
    const items = [];
    let currentItem = [];
    let index = startIndex;

    while (index < lines.length) {
      const line = lines[index];

      if (!line.trim()) {
        index += 1;
        break;
      }

      const sameTypeMatch = line.match(sameTypePattern);
      if (sameTypeMatch) {
        if (currentItem.length) {
          items.push(currentItem);
        }
        currentItem = [sameTypeMatch[1]];
        index += 1;
        continue;
      }

      if (currentItem.length && /^[ \t]{2,}\S/.test(line)) {
        currentItem.push(line.trim());
        index += 1;
        continue;
      }

      if (anyListPattern.test(line)) {
        break;
      }

      break;
    }

    if (currentItem.length) {
      items.push(currentItem);
    }

    return { ordered, items, nextIndex: index };
  }

  function renderListItem(itemLines, resourcePath) {
    const content = itemLines.join("\n").trim();
    const taskMatch = content.match(/^\[([ xX])\]\s+([\s\S]+)$/);

    if (taskMatch) {
      const checked = taskMatch[1].toLowerCase() === "x";
      return `
        <li class="task-list-item">
          <label class="task-item">
            <input type="checkbox" disabled ${checked ? "checked" : ""}>
            <span>${renderInline(taskMatch[2], resourcePath)}</span>
          </label>
        </li>
      `;
    }

    return `<li>${renderInline(content, resourcePath)}</li>`;
  }

  function isBlockBoundary(lines, index) {
    const line = lines[index];

    if (!line || !line.trim()) {
      return true;
    }

    if (/^\s*(```|~~~)/.test(line)) {
      return true;
    }

    if (/^\s{0,3}#{1,6}\s+/.test(line)) {
      return true;
    }

    if (/^\s*>\s?/.test(line)) {
      return true;
    }

    if (isListStart(line)) {
      return true;
    }

    if (/^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
      return true;
    }

    if (index + 1 < lines.length && line.includes("|") && isTableSeparator(lines[index + 1])) {
      return true;
    }

    return false;
  }

  function renderMarkdown(source, resourcePath, headings = [], usedIds = new Set()) {
    const lines = String(source || "").replace(/\r\n?/g, "\n").split("\n");
    const blocks = [];
    let index = 0;

    while (index < lines.length) {
      const line = lines[index];

      if (!line.trim()) {
        index += 1;
        continue;
      }

      const fenceMatch = line.match(/^\s*(```|~~~)\s*([^`]*)$/);
      if (fenceMatch) {
        const fence = fenceMatch[1];
        const language = (fenceMatch[2] || "").trim().split(/\s+/)[0];
        const codeLines = [];
        let cursor = index + 1;

        while (cursor < lines.length && !new RegExp(`^\\s*${fence}\\s*$`).test(lines[cursor])) {
          codeLines.push(lines[cursor]);
          cursor += 1;
        }

        blocks.push(`
          <div class="markdown-codeblock">
            ${language ? `<div class="markdown-codeblock__label">${escapeHtml(language)}</div>` : ""}
            <pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>
          </div>
        `);
        index = cursor < lines.length ? cursor + 1 : cursor;
        continue;
      }

      const headingMatch = line.match(/^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const text = headingMatch[2].trim();
        const id = slugifyHeading(text, usedIds);
        headings.push({ level, text: stripMarkdownSyntax(text), id });
        blocks.push(`<h${level} id="${escapeHtml(id)}">${renderInline(text, resourcePath)}</h${level}>`);
        index += 1;
        continue;
      }

      if (/^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
        blocks.push("<hr>");
        index += 1;
        continue;
      }

      if (index + 1 < lines.length && line.includes("|") && isTableSeparator(lines[index + 1])) {
        const table = renderTable(lines, index, resourcePath);
        blocks.push(table.html);
        index = table.nextIndex;
        continue;
      }

      if (/^\s*>\s?/.test(line)) {
        const quoteLines = [];
        let cursor = index;

        while (cursor < lines.length && /^\s*>\s?/.test(lines[cursor])) {
          quoteLines.push(lines[cursor].replace(/^\s*>\s?/, ""));
          cursor += 1;
        }

        const quoteContent = renderMarkdown(quoteLines.join("\n"), resourcePath, headings, usedIds);
        blocks.push(`<blockquote>${quoteContent.html}</blockquote>`);
        index = cursor;
        continue;
      }

      if (isListStart(line)) {
        const list = collectListBlock(lines, index);
        const tag = list.ordered ? "ol" : "ul";
        blocks.push(`<${tag}>${list.items.map((item) => renderListItem(item, resourcePath)).join("")}</${tag}>`);
        index = list.nextIndex;
        continue;
      }

      const paragraphLines = [];
      let cursor = index;

      while (cursor < lines.length && !isBlockBoundary(lines, cursor)) {
        paragraphLines.push(lines[cursor].trim());
        cursor += 1;
      }

      blocks.push(`<p>${renderInline(paragraphLines.join("\n"), resourcePath)}</p>`);
      index = cursor;
    }

    return { html: blocks.join(""), headings };
  }

  function getRenderedMarkdown(resource) {
    if (markdownPreviewCache.has(resource.path)) {
      return markdownPreviewCache.get(resource.path);
    }

    const rendered = renderMarkdown(resource.content || "", resource.path);
    markdownPreviewCache.set(resource.path, rendered);
    return rendered;
  }

  function renderMarkdownToc(headings) {
    if (headings.length <= 1) {
      return `<p class="markdown-toc__empty">本页没有可折叠目录，直接阅读正文即可。</p>`;
    }

    return `
      <div class="markdown-toc__header">目录</div>
      <nav class="markdown-toc__list">
        ${headings
          .map(
            (heading) => `
              <a
                class="markdown-toc__link markdown-toc__link--level-${Math.min(heading.level, 4)}"
                href="#${escapeHtml(heading.id)}"
                data-markdown-scroll="${escapeHtml(heading.id)}"
              >
                ${escapeHtml(heading.text)}
              </a>
            `
          )
          .join("")}
      </nav>
    `;
  }

  function renderMarkdownBadges(resource) {
    return [
      resource.kindLabel,
      resource.sectionTitle,
      resource.lessonTitle,
      resource.languageLabel,
      resource.purpose,
    ]
      .filter(Boolean)
      .map((badge, index) => `<span class="badge ${index > 0 ? "badge--soft" : ""}">${escapeHtml(badge)}</span>`)
      .join("");
  }

  function scrollMarkdownToAnchor(anchor) {
    if (!anchor) {
      dom.markdownScroll.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const decodedAnchor = decodeURIComponent(anchor);
    const target = Array.from(dom.markdownContent.querySelectorAll("[id]")).find(
      (element) => element.id === decodedAnchor
    );

    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function openMarkdownPreview(resourcePath, anchor = "") {
    const resource = resourceByPath.get(resourcePath);

    if (!resource || resource.kind !== "markdown") {
      return;
    }

    state.lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    state.activeMarkdownPath = resourcePath;
    state.activeMarkdownAnchor = anchor;

    const rendered = getRenderedMarkdown(resource);
    dom.markdownTitle.textContent = resource.title;
    dom.markdownMeta.textContent = resource.path;
    dom.markdownBadges.innerHTML = renderMarkdownBadges(resource);
    dom.markdownToc.innerHTML = renderMarkdownToc(rendered.headings);
    dom.markdownContent.innerHTML = rendered.html;
    dom.markdownOpenRaw.href = pathToHref(resource.path);
    dom.markdownOverlay.hidden = false;
    document.body.classList.add("is-modal-open");
    dom.markdownScroll.scrollTop = 0;

    requestAnimationFrame(() => {
      if (anchor) {
        scrollMarkdownToAnchor(anchor);
      }
      dom.markdownClose.focus();
    });
  }

  function closeMarkdownPreview() {
    if (!state.activeMarkdownPath) {
      return;
    }

    state.activeMarkdownPath = null;
    state.activeMarkdownAnchor = "";
    dom.markdownOverlay.hidden = true;
    document.body.classList.remove("is-modal-open");
    dom.markdownContent.innerHTML = "";
    dom.markdownToc.innerHTML = "";

    if (state.lastFocusedElement) {
      state.lastFocusedElement.focus();
      state.lastFocusedElement = null;
    }
  }

  function renderOverview() {
    const repoOverview = curation.repoOverview || {};
    const visibleResources = getVisibleCatalog();
    const environmentCount = getSectionCount("environment");
    const referenceCount = getSectionCount("references");

    dom.repoSummary.textContent = repoOverview.summary || "";
    dom.overviewStats.innerHTML = [
      { label: "课程节数", value: `${lessons.length}` },
      { label: "可读资源", value: `${visibleResources.length}` },
      { label: "环境配置文件", value: `${environmentCount}` },
      { label: "公共文献资料", value: `${referenceCount}` },
    ]
      .map(
        (item) => `
          <div class="stat-card">
            <div class="stat-card__value">${escapeHtml(item.value)}</div>
            <div class="stat-card__label">${escapeHtml(item.label)}</div>
          </div>
        `
      )
      .join("");

    dom.overviewLinks.innerHTML = (repoOverview.links || [])
      .map((link) => {
        const resource = resourceByPath.get(link.path);
        return `
          <a class="quick-link-card" ${getResourceLinkAttributes(link.path)}>
            <div class="link-title">${escapeHtml(link.label)}</div>
            <p class="link-meta">${escapeHtml(link.summary)}</p>
            <div class="badge-row">${renderPreviewBadge(resource)}</div>
          </a>
        `;
      })
      .join("");
  }

  function renderTeacherStart() {
    dom.teacherStart.innerHTML = (curation.teacherStart || [])
      .map((entry) => {
        const resource = resourceByPath.get(entry.path);
        return `
          <a class="teacher-start-card" ${getResourceLinkAttributes(entry.path)}>
            <div class="teacher-start-card__kicker">${escapeHtml(entry.kicker)}</div>
            <div class="link-title">${escapeHtml(entry.label)}</div>
            <p class="teacher-start-summary">${escapeHtml(entry.summary)}</p>
            <div class="badge-row">${renderPreviewBadge(resource)}</div>
          </a>
        `;
      })
      .join("");
  }

  function renderResourceZones() {
    dom.resourceZones.innerHTML = (curation.resourceZones || [])
      .map((zone) => {
        const quickLinks = (zone.links || [])
          .map((link) => {
            const resource = resourceByPath.get(link.path);
            const previewClass = resource?.kind === "markdown" ? " badge--preview" : " badge--soft";
            return `
              <a class="badge${previewClass}" ${getResourceLinkAttributes(link.path)}>${escapeHtml(link.label)}</a>
            `;
          })
          .join("");

        return `
          <section class="zone-card">
            <div class="zone-card__count">${escapeHtml(sectionLabels[zone.section] || zone.title)} · ${getSectionCount(zone.section)} 项</div>
            <div class="link-title">${escapeHtml(zone.title)}</div>
            <p class="zone-summary">${escapeHtml(zone.summary)}</p>
            <div class="badge-row">${quickLinks}</div>
          </section>
        `;
      })
      .join("");
  }

  function renderLessonRoute() {
    dom.lessonRoute.innerHTML = lessons
      .map(
        (lesson) => `
          <button
            class="lesson-link"
            type="button"
            style="--lesson-accent: ${escapeHtml(lesson.accent)};"
            aria-current="${lesson.id === state.selectedLessonId ? "true" : "false"}"
            data-lesson-id="${escapeHtml(lesson.id)}"
          >
            <div class="lesson-number">Lesson ${escapeHtml(String(lesson.index))}</div>
            <div class="lesson-link__title">${escapeHtml(lesson.title)}</div>
            <p class="lesson-summary">${escapeHtml(lesson.summary)}</p>
            <div class="lesson-link__footer">
              <span class="${statusClass(lesson.statusTone)}">${escapeHtml(lesson.status)}</span>
            </div>
          </button>
        `
      )
      .join("");

    dom.lessonRoute.querySelectorAll("[data-lesson-id]").forEach((button) => {
      button.addEventListener("click", () => {
        openLesson(button.getAttribute("data-lesson-id"));
      });
    });
  }

  function renderLessonQuickLinks(lesson) {
    return (lesson.quickLinks || [])
      .map((link) => {
        const resource = resourceByPath.get(link.path);
        const badges = [
          link.purpose || resource?.purpose,
          resource?.kindLabel || (resource?.kind && (kindLabels[resource.kind] || resource.kind)),
          resource?.language && languageLabels[resource.language],
        ]
          .filter(Boolean)
          .map((badge) => `<span class="badge">${escapeHtml(badge)}</span>`)
          .join("");

        return `
          <a class="lesson-link-card" ${getResourceLinkAttributes(link.path)}>
            <div class="link-title">${escapeHtml(link.label)}</div>
            <p class="resource-summary">${escapeHtml(link.summary)}</p>
            <div class="badge-row">${badges}${renderPreviewBadge(resource)}</div>
          </a>
        `;
      })
      .join("");
  }

  function renderResourceCards(resources) {
    if (!resources.length) {
      return `<div class="empty-state">当前筛选下没有可显示的资料。</div>`;
    }

    return `
      <div class="resource-groups">
        ${resources
          .map(
            (resource) => `
              <a class="resource-card${resource.kind === "markdown" ? " resource-card--markdown" : ""}" ${getResourceLinkAttributes(resource.path)}>
                <div class="resource-card__title">${escapeHtml(resource.title)}</div>
                <p class="resource-caption">${escapeHtml(resource.summary || resource.path)}</p>
                <div class="resource-card__footer">
                  <span class="badge">${escapeHtml(resource.kindLabel)}</span>
                  <span class="badge badge--soft">${escapeHtml(resource.languageLabel)}</span>
                  <span class="badge badge--soft">${escapeHtml(resource.purpose)}</span>
                  ${renderPreviewBadge(resource)}
                </div>
              </a>
            `
          )
          .join("")}
      </div>
    `;
  }

  function renderLessonDetail() {
    const lesson = lessonMap.get(state.selectedLessonId);
    if (!lesson) {
      dom.lessonDetail.innerHTML = `<div class="empty-state">没有找到课程信息。</div>`;
      return;
    }

    const lessonResources = getLessonResources(lesson.id);
    const primaryGroups = primaryPurposes
      .map((purpose) => ({
        purpose,
        items: lessonResources.filter(
          (resource) =>
            resource.purpose === purpose &&
            resource.visibility !== "maintenance" &&
            resource.visibility !== "archived"
        ),
      }))
      .filter((group) => group.items.length);

    const sourceResources = lessonResources.filter((resource) => resource.purpose === "资料来源");
    const maintenanceResources = lessonResources.filter(
      (resource) => resource.visibility === "maintenance" || resource.visibility === "archived" || resource.purpose === "维护记录"
    );

    dom.lessonDetail.innerHTML = `
      <div class="detail-hero">
        <div class="detail-hero__media">
          <img src="${pathToHref(lesson.image)}" alt="${escapeHtml(lesson.title)}">
        </div>
        <div class="detail-hero__copy">
          <div class="detail-title-row">
            <h3>${escapeHtml(lesson.title)}</h3>
            <span class="${statusClass(lesson.statusTone)}">${escapeHtml(lesson.status)}</span>
          </div>
          <p class="detail-subtitle">${escapeHtml(lesson.subtitle)}</p>
          <p class="detail-summary">${escapeHtml(lesson.summary)}</p>
          <div class="tag-row">
            ${(lesson.focus || []).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}
          </div>
        </div>
      </div>

      <div class="detail-actions">
        <h4>本课核心入口</h4>
        <div class="detail-links">${renderLessonQuickLinks(lesson)}</div>
      </div>

      <div class="detail-panels">
        ${primaryGroups
          .map(
            (group) => `
              <section class="detail-group">
                <h4>${escapeHtml(group.purpose)}</h4>
                ${renderResourceCards(group.items)}
              </section>
            `
          )
          .join("")}

        <section class="detail-group maintenance-panel">
          <h4>来源与维护</h4>
          ${
            sourceResources.length
              ? renderResourceCards(sourceResources)
              : `<div class="empty-state">本课暂未单独整理资料来源条目。</div>`
          }
          ${
            state.showMaintenance
              ? maintenanceResources.length
                ? `
                    <div class="detail-group">
                      <h4>维护资料</h4>
                      ${renderResourceCards(maintenanceResources)}
                    </div>
                  `
                : ""
              : ""
          }
        </section>
      </div>
    `;
  }

  function filterResources() {
    const query = state.search.trim().toLowerCase();

    return getSortedResources(
      getVisibleCatalog().filter((resource) => {
        if (state.section !== "all" && resource.section !== state.section) {
          return false;
        }

        if (state.kind !== "all" && resource.kind !== state.kind) {
          return false;
        }

        if (state.language !== "all" && resource.language !== state.language) {
          return false;
        }

        if (state.purpose !== "all" && resource.purpose !== state.purpose) {
          return false;
        }

        if (!query) {
          return true;
        }

        const haystack = [resource.title, resource.path, resource.purpose, resource.sectionTitle, resource.lessonTitle || ""]
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      })
    );
  }

  function renderResourceResults() {
    const results = filterResources();
    dom.librarySummary.textContent = `当前显示 ${results.length} 项资料${state.showMaintenance ? "（含维护资料）" : ""}。`;

    if (!results.length) {
      dom.resourceResults.innerHTML = `<div class="empty-state">没有匹配的资源，请调整筛选条件。</div>`;
      return;
    }

    dom.resourceResults.innerHTML = results
      .map(
        (resource) => `
          <a class="resource-card resource-result-row${resource.kind === "markdown" ? " resource-card--markdown" : ""}" ${getResourceLinkAttributes(resource.path)}>
            <div class="resource-result-row__main">
              <div class="resource-title">${escapeHtml(resource.title)}</div>
              <p class="resource-path">${escapeHtml(resource.path)}</p>
            </div>
            <div class="badge-row">
              <span class="badge">${escapeHtml(resource.kindLabel)}</span>
              <span class="badge badge--soft">${escapeHtml(resource.sectionTitle)}</span>
              ${resource.lessonTitle ? `<span class="badge badge--soft">${escapeHtml(resource.lessonTitle)}</span>` : ""}
              <span class="badge badge--soft">${escapeHtml(resource.languageLabel)}</span>
              <span class="badge badge--soft">${escapeHtml(resource.purpose)}</span>
              ${renderPreviewBadge(resource)}
            </div>
          </a>
        `
      )
      .join("");
  }

  function syncStateFromInputs() {
    state.search = dom.searchInput.value;
    state.section = dom.sectionFilter.value;
    state.kind = dom.kindFilter.value;
    state.language = dom.languageFilter.value;
    state.purpose = dom.purposeFilter.value;
    state.showMaintenance = dom.maintenanceToggle.checked;
  }

  function resetFilters() {
    dom.searchInput.value = "";
    dom.sectionFilter.value = "all";
    dom.kindFilter.value = "all";
    dom.languageFilter.value = "all";
    dom.purposeFilter.value = "all";
    dom.maintenanceToggle.checked = false;
    syncStateFromInputs();
    renderOverview();
    renderLessonDetail();
    renderResourceResults();
  }

  function handleHashRoute(shouldScroll) {
    const hash = getHash();
    if (lessonMap.has(hash)) {
      state.selectedLessonId = hash;
      renderLessonRoute();
      renderLessonDetail();
      if (shouldScroll) {
        dom.lessonDetail.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    renderLessonRoute();
    renderLessonDetail();
  }

  function shouldInterceptMarkdownClick(event) {
    return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
  }

  function bindEvents() {
    [
      dom.searchInput,
      dom.sectionFilter,
      dom.kindFilter,
      dom.languageFilter,
      dom.purposeFilter,
      dom.maintenanceToggle,
    ].forEach((element) => {
      element.addEventListener("input", () => {
        syncStateFromInputs();
        renderOverview();
        renderLessonDetail();
        renderResourceResults();
      });
      element.addEventListener("change", () => {
        syncStateFromInputs();
        renderOverview();
        renderLessonDetail();
        renderResourceResults();
      });
    });

    dom.resetFilters.addEventListener("click", resetFilters);

    window.addEventListener("hashchange", () => {
      if (!state.activeMarkdownPath) {
        handleHashRoute(true);
      }
    });

    document.addEventListener("click", (event) => {
      const closeTarget = event.target.closest("[data-markdown-close]");
      if (closeTarget) {
        event.preventDefault();
        closeMarkdownPreview();
        return;
      }

      const scrollTarget = event.target.closest("[data-markdown-scroll]");
      if (scrollTarget) {
        event.preventDefault();
        scrollMarkdownToAnchor(scrollTarget.getAttribute("data-markdown-scroll") || "");
        return;
      }

      const resourceLink = event.target.closest("[data-resource-path]");
      if (resourceLink && shouldInterceptMarkdownClick(event)) {
        const resourcePath = resourceLink.getAttribute("data-resource-path");
        const resource = resourceByPath.get(resourcePath);

        if (resource?.kind === "markdown") {
          event.preventDefault();
          openMarkdownPreview(resourcePath, resourceLink.getAttribute("data-markdown-anchor") || "");
        }
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && state.activeMarkdownPath) {
        closeMarkdownPreview();
      }
    });
  }

  function init() {
    renderOverview();
    renderTeacherStart();
    renderResourceZones();
    handleHashRoute(false);
    renderResourceResults();
    bindEvents();
  }

  init();
})();
