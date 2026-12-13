const categories = ["现代诗", "oc", "同人", "随笔", "其他（待补充）"];
const fallbackDocument = `# 现代诗
## 周六之歌
我是水底的淤泥，我是泥里的鱼

爱情不会阻拦我，饥饿不会阻拦我

露宿街头的时候从旁路过的
大象也不会踩到我，

我在雨里，在纸动物的肚子里，
在你脖子后方骨头的缝隙里，

愤怒不会点燃我，裁纸刀不会划破我。

但是，颜料罐可以装下我，
注射器可以容纳我，
星期与星期之间下陷的凹洞可以塞下我。

狐狸可以吃掉我，水银可以腐蚀我，
当我滋滋作响，冒着气泡的时候，

一张白纸就可以画下我。一些胶水就可以杀死我。

26年4月18日

# oc
# 同人
# 随笔
# 其他（待补充）`;

function parseDocument(text) {
  const result = [];
  let category = null;
  let article = null;
  const saveArticle = () => {
    if (category && article) category.articles.push(article);
    article = null;
  };
  for (const line of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    if (line.startsWith("# ") && !line.startsWith("## ")) {
      saveArticle();
      const name = line.slice(2).trim();
      category = result.find(item => item.name === name);
      if (!category) {
        category = { name, articles: [] };
        result.push(category);
      }
    } else if (line.startsWith("## ")) {
      saveArticle();
      article = { title: line.slice(3).trim(), lines: [] };
      if (!category) {
        category = { name: "未分类", articles: [] };
        result.push(category);
      }
    } else if (article && !line.trim().startsWith("<!--")) {
      article.lines.push(line);
    }
  }
  saveArticle();
  for (const name of categories) {
    if (!result.some(item => item.name === name)) result.push({ name, articles: [] });
  }
  return result.sort((a, b) => categories.indexOf(a.name) - categories.indexOf(b.name));
}

function addArticleText(container, lines) {
  let paragraph = [];
  const flush = () => {
    if (!paragraph.length) return;
    const p = document.createElement("p");
    p.className = "article-paragraph";
    paragraph.forEach((line, index) => {
      if (index) p.append(document.createElement("br"));
      p.append(document.createTextNode(line));
    });
    container.append(p);
    paragraph = [];
  };
  for (const line of lines) {
    if (line.trim() === "") flush();
    else paragraph.push(line);
  }
  flush();
}

function render(groups) {
  const params = new URLSearchParams(location.search);
  const categoryName = params.get("category") || "现代诗";
  const group = groups.find(item => item.name === categoryName) || groups[0];
  const nav = document.querySelector("#articles-nav");
  const main = document.querySelector("#articles-main");
  const side = document.querySelector("#articles-side");

  nav.innerHTML = `<h1>文章分类</h1>${groups.map(item => `
    <details ${item.name === group.name ? "open" : ""}>
      <summary>${item.name}</summary>
      <ul>
        ${item.articles.length ? item.articles.map((entry, index) => `<li><a href="articles.html?category=${encodeURIComponent(item.name)}#article-${index}">${entry.title}</a></li>`).join("") : `<li class="empty-category">${item.name === "其他（待补充）" ? "待补充" : "暂无文章"}</li>`}
      </ul>
    </details>
  `).join("")}`;

  if (!group.articles.length) {
    main.innerHTML = "";
    const heading = document.createElement("h1");
    heading.className = "category-heading";
    heading.textContent = group.name;
    const message = document.createElement("p");
    message.className = "empty-message";
    message.textContent = "这个栏目暂时还没有文章。可以在 articles.md 文档里添加。";
    main.append(heading, message);
    side.innerHTML = `<h2>本栏文章</h2><p>暂无文章</p>`;
    return;
  }

  main.innerHTML = "";
  const categoryHeading = document.createElement("h1");
  categoryHeading.className = "category-heading";
  categoryHeading.textContent = group.name;
  main.append(categoryHeading);
  group.articles.forEach((article, index) => {
    const entry = document.createElement("article");
    entry.className = "article-entry";
    entry.id = `article-${index}`;
    const title = document.createElement("h2");
    title.className = "article-title";
    title.textContent = article.title;
    const body = document.createElement("div");
    body.className = "article-body";
    addArticleText(body, article.lines);
    entry.append(title, body);
    main.append(entry);
  });

  side.innerHTML = `<h2>本栏文章</h2><ul>${group.articles.map((entry, index) => `<li><a href="#article-${index}">${entry.title}</a></li>`).join("")}</ul>`;
}

async function loadArticleDocument() {
  try {
    const response = await fetch("articles.md", { cache: "no-store" });
    if (!response.ok) throw new Error("文章文档读取失败");
    render(parseDocument(await response.text()));
  } catch (error) {
    render(parseDocument(fallbackDocument));
  }
}
loadArticleDocument();





