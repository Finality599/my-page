const query = new URLSearchParams(window.location.search);
const selectedPerson = query.get("person");
const selectedPage = query.get("page") || (selectedPerson ? "person" : "overview");
const main = document.querySelector("#wiki-main");
const side = document.querySelector("#wiki-side");
const avatarPath = name => `images/oc/avatars/${name}`;
const ocOtherPages = {
  world: {
    title: "世界观简介",
    sections: [
      { id: "world-overview", title: "世界概况", text: "这里可以补充 OC 世界的时代、地理和基本规则。当前内容为占位文字。" },
      { id: "world-history", title: "历史与纪年", text: "可以在这里整理重要历史事件、纪年方法和时代变化。" },
      { id: "world-magic", title: "力量与日常", text: "可以介绍这个世界中的力量体系、生活方式和常见设定。" }
    ]
  },
  factions: {
    title: "势力一览",
    sections: [
      { id: "faction-one", title: "势力一：待命名", text: "在这里补充势力简介、目标、成员和相关图片。" },
      { id: "faction-two", title: "势力二：待命名", text: "增加势力时，可以复制这一块并修改标题和内容。" },
      { id: "faction-three", title: "其他组织", text: "此处继续添加组织、团体或国家资料。" }
    ]
  }
};

function parseIndex(markdown) {
  const groups = [];
  let group = null;
  for (const rawLine of markdown.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith("# ") && !line.startsWith("## ")) {
      group = { id: `birthplace-${groups.length}`, birthplace: line.slice(2).trim(), people: [] };
      groups.push(group);
    } else if (group && line.startsWith("- ")) {
      const [id, name, avatar] = line.slice(2).split("|").map(part => part.trim());
      if (id && name) group.people.push({ id, name, avatar: avatar || "person-01.png" });
    }
  }
  return groups;
}

function renderOverview(groups) {
  main.innerHTML = `<h1 class="page-title">人物总览</h1>${groups.map(group => `
    <section class="birthplace-section" id="${group.id}">
      <h2>${group.birthplace}</h2>
      <div class="person-grid">
        ${group.people.map(person => `
          <article class="person-card">
            <a class="person-photo-link" href="oc.html?person=${encodeURIComponent(person.id)}" aria-label="打开${person.name}的档案">
              <img src="${avatarPath(person.avatar)}" alt="${person.name}的头像占位图" loading="lazy" width="160" height="160">
            </a>
            <a class="person-name" href="oc.html?person=${encodeURIComponent(person.id)}">${person.name}</a>
          </article>
        `).join("")}
      </div>
    </section>
  `).join("")}`;
  side.innerHTML = `<h2>出生地目录</h2><ul>${groups.map(group => `<li><a href="#${group.id}">${group.birthplace}</a></li>`).join("")}</ul>`;
}

function appendMarkdownText(container, lines) {
  let paragraph = [];
  const flush = () => {
    if (!paragraph.length) return;
    const p = document.createElement("p");
    p.style.whiteSpace = "pre-wrap";
    p.textContent = paragraph.join("\n");
    container.append(p);
    paragraph = [];
  };
  for (const line of lines) {
    if (line.trim() === "") flush();
    else paragraph.push(line);
  }
  flush();
}

function parseProfile(markdown) {
  const result = { name: "未命名角色", fields: {}, sections: [] };
  let activeSection = null;
  for (const line of markdown.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    if (line.startsWith("# ") && !line.startsWith("## ")) {
      result.name = line.slice(2).trim();
    } else if (line.startsWith("## ")) {
      activeSection = { title: line.slice(3).trim(), lines: [] };
      result.sections.push(activeSection);
    } else if (activeSection) {
      activeSection.lines.push(line);
    } else {
      const match = line.match(/^([^:：]+)[:：]\s*(.*)$/);
      if (match) result.fields[match[1].trim()] = match[2].trim();
    }
  }
  return result;
}

function renderPerson(profile) {
  main.innerHTML = "";
  profile.sections.forEach(section => {
    const block = document.createElement("section");
    block.className = "article-section";
    const title = document.createElement("h2");
    title.textContent = section.title;
    block.append(title);
    appendMarkdownText(block, section.lines);
    main.append(block);
  });
  const photo = profile.fields["头像"] || "person-01.png";
  const birth = profile.fields["出生地"] || "未知";
  side.innerHTML = `<h2 class="profile-name">${profile.name}</h2><img class="profile-photo" src="${avatarPath(photo)}" alt="${profile.name}的头像" width="180" height="180"><dl class="profile-facts"><dt>姓名</dt><dd>${profile.name}</dd><dt>性别</dt><dd>${profile.fields["性别"] || "待补充"}</dd><dt>年龄</dt><dd>${profile.fields["年龄"] || "待补充"}</dd><dt>状态</dt><dd>${profile.fields["状态"] || "待补充"}</dd><dt>出生地</dt><dd>${birth}</dd></dl>`;
}

function renderInfoPage(page) {
  const info = ocOtherPages[page];
  main.innerHTML = `<h1 class="page-title">${info.title}</h1>${info.sections.map(section => `<section class="article-section" id="${section.id}"><h2>${section.title}</h2><p>${section.text}</p></section>`).join("")}`;
  side.innerHTML = `<h2>本页目录</h2><ul>${info.sections.map(section => `<li><a href="#${section.id}">${section.title}</a></li>`).join("")}</ul>`;
}

async function loadPage() {
  try {
    if (selectedPerson) {
      if (!/^[a-zA-Z0-9_-]+$/.test(selectedPerson)) throw new Error("人物编号无效");
      const response = await fetch(`oc/characters/${selectedPerson}.md`, { cache: "no-store" });
      if (!response.ok) throw new Error("人物档案暂时无法读取");
      renderPerson(parseProfile(await response.text()));
      return;
    }
    const indexResponse = await fetch("oc-index.md", { cache: "no-store" });
    if (!indexResponse.ok) throw new Error("人物目录暂时无法读取");
    const groups = parseIndex(await indexResponse.text());
    if (selectedPage === "world" || selectedPage === "factions") renderInfoPage(selectedPage);
    else renderOverview(groups);
  } catch (error) {
    main.innerHTML = `<h1 class="page-title">页面暂时无法读取</h1><p>请使用“本地预览网站.bat”打开网站，或确认相关 Markdown 文件已保存。</p>`;
    side.innerHTML = "";
  }
}
loadPage();

