// 首页可编辑文字。将来添加导航项目时，在 navigationItems 里增加一项。
const pageContent = {
  navigationTitle: "导航",
  navigationItems: ["oc百科", "跑团log", "文章"],
  introductionTitle: "还有好多没做呢……",
  profileText: "我是大茶/眼镜反派厨\n很高兴认识你"
};

document.querySelector("#navigation-title").textContent = pageContent.navigationTitle;
const navigation = document.querySelector("#navigation-items");
pageContent.navigationItems.forEach(label => {
  const row = document.createElement("div");
  row.className = "navigation-item";
  const icon = document.createElement("img");
  icon.src = "images/navigation-heart.gif";
  icon.alt = "";
  icon.setAttribute("aria-hidden", "true");
  row.append(icon);

  if (label === "oc百科" || label === "文章") {
    const link = document.createElement("a");
    link.href = label === "oc百科" ? "oc.html" : "articles.html";
    link.textContent = label;
    row.append(link);
  } else {
    const text = document.createElement("span");
    text.textContent = label;
    row.append(text);
  }
  navigation.append(row);
});
document.querySelector("#introduction-title").textContent = pageContent.introductionTitle;

const profileText = document.querySelector("#profile-text");
const highlightPhrase = "大茶/眼镜反派厨";
pageContent.profileText.split("\n").forEach((line, index) => {
  if (index > 0) profileText.append(document.createElement("br"));
  const phraseIndex = line.indexOf(highlightPhrase);
  if (phraseIndex === -1) {
    profileText.append(document.createTextNode(line));
    return;
  }
  profileText.append(document.createTextNode(line.slice(0, phraseIndex)));
  const highlight = document.createElement("span");
  highlight.className = "name-highlight";
  highlight.textContent = highlightPhrase;
  profileText.append(highlight, document.createTextNode(line.slice(phraseIndex + highlightPhrase.length)));
});

const avatarButton = document.querySelector("#avatar-button");
const avatarImage = avatarButton.querySelector("img");
const avatarImages = ["images/home-avatar.png", "images/home-avatar-2.png"];
let activeAvatar = 0;
avatarButton.setAttribute("aria-label", "点击切换头像");
avatarButton.addEventListener("click", () => {
  activeAvatar = 1 - activeAvatar;
  avatarImage.src = avatarImages[activeAvatar];
  avatarImage.alt = activeAvatar === 0 ? "大茶 / 眼镜反派厨的头像" : "大茶 / 眼镜反派厨的第二张头像";
  avatarButton.classList.remove("bounce");
  void avatarButton.offsetWidth;
  avatarButton.classList.add("bounce");
});
avatarButton.addEventListener("animationend", () => avatarButton.classList.remove("bounce"));


