const aliases = {
  故宫博物院: "故宫",
  天坛公园: "天坛",
  武侯祠: "成都武侯祠",
  人民公园: "人民公园 (成都)",
  锦里古街: "锦里",
  上海博物馆东馆: "上海博物馆东馆",
  西安城墙永宁门: "永宁门 (西安)",
  三峡博物馆: "重庆中国三峡博物馆",
  磁器口古镇: "磁器口 (重庆)",
  苏州博物馆本馆: "苏州博物馆",
  中央大街: "中央大街 (哈尔滨)",
  星光大道: "星光大道 (香港)",
  大馆: "大馆 (香港)",
  白马寺: "白马寺 (洛阳)",
  天门山: "天门山 (张家界)",
  黄龙洞: "黄龙洞 (张家界)",
  高庙: "中卫高庙",
  天涯海角: "天涯海角 (海南)",
};
export function lookup(p) {
  const params = new URLSearchParams({
    origin: "*",
    action: "query",
    format: "json",
    formatversion: 2,
    prop: "pageimages|coordinates|pageprops",
    piprop: "thumbnail",
    pilicense: "free",
    pithumbsize: 900,
    redirects: 1,
    converttitles: 1,
    titles: aliases[p[2]] || p[2],
  });
  return "https://zh.wikipedia.org/w/api.php?" + params;
}
