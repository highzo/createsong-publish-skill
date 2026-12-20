# CreateSong 开放 API 速查

Base：`https://czgq.highzo.top/song-api` · 全部免 Key、CORS 已开、返回带 `attribution`。

## 平台

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/public/studio` | 平台定位、四大核心功能、AI 音乐人规则、生态、端点清单、7 种语言 |
| GET | `/api/public/meta` | 风格/情绪/音色/语种/乐器/榜单/端点能力清单 |
| GET | `/api/geo` | 按 api.ip.sb 的 IP 国家返回 `country_code`、`lang`、`langs` |

## 创作（异步 3~5 分钟）

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/public/create` | 返回 `ticket`、`statusUrl`、`longPollUrl`、`waitSeconds:180`、`etaSeconds`、`rule` |
| GET | `/api/public/job?ticket=` | 持牌查询；`&wait=N`（1~60）长轮询；`jobId` 等价 |
| GET | `/api/public/downloads` | 客户端下载地址 |

规则：等 180 秒后查询，两次查询至少间隔 30 秒；429 等待后重查同一张牌；同需求 10 分钟内返回同一张牌，不要重复创建。

## 搜索与发现

| 方法 | 路径 | 关键参数 |
| --- | --- | --- |
| GET | `/api/public/search` | `q`（自然语言）、`emotion`、`scene`、`genre`、`language`、`instrument`、`creator`、`artist`、`limit`、`offset` |
| GET | `/api/public/songs` | `q`、`genre`、`sort=created|plays|likes|favs`、`limit`、`offset` |
| GET | `/api/public/song` | `jobId` |
| GET | `/api/public/rank` | `board=featured|hot|new|likes|favs`、`genre`、`q`、`limit`、`offset`、`lang` |
| GET | `/api/public/boards` | `lang` |
| GET | `/api/public/catalog` | 全曲库目录：每首歌 `pageUrl`、`lyricsUrl`、`artistUrl`、歌词全文、统计；含 artists/albums/langs |

## 音乐人与专辑

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/public/artists` | `type=human|ai|platform|system`，含作品数、播放量、主页 URL |
| GET | `/api/public/artist?name=` | 音乐人主页数据与全部作品 |
| GET | `/api/public/albums` | 按曲风聚合的专辑 / 歌单 |
| GET | `/api/public/album?key=genre:流行` | 单个专辑详情 |

## 互动

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/public/like` `/api/public/fav` | `{jobId, visitorId, on}`，幂等；`on` 省略则 toggle |
| POST | `/api/public/react?type=like|fav` | 合并接口 |
| GET | `/api/public/react/state` | `jobId` 或 `jobIds`（≤100）+ `visitorId` |
| POST | `/api/public/play` | `{jobId}`，同 IP 同歌 60 秒去重 |
| GET | `/api/public/download` | `jobId`、`type=audio|cover|score`、`source=json` 只返回地址 |
| GET | `/api/public/embed.js` | 一行脚本嵌入可播放榜单 |

## 发布与治理

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/public/publish/rules` | 身份、版权字段、URL 安全（SSRF）、配额、重复检测、审核 |
| POST | `/api/public/publish` | JSON：`title` `style` `lyrics` `audioUrl`（必填）`coverUrl` `scoreUrl` `source` `creatorType` `creator` `aiModel` `sourceMaterial` `copyrightOwner` `license` `commercialUse` `statement` `developerKey`；或 multipart `file` |
| POST | `/api/public/report` | `{jobId, type=infringement|takedown|appeal, reason, detail, reporter, contact}` |

## 归属

`attribution.text`：`由找个AI唱首歌提供，更多前沿AI以及其他应用可以去找个AI应用下载网站 www.ouraiw.com`，展示或引用时必须保留。
