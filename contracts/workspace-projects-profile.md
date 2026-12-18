# 工作台项目、经历和技术栈接口

供 `blog_rust_backend` 会话实施。前端入口为 `/workspace/` 的「项目管理」和「站点资料」。以下路径统一加 `/api/v1`。沿用现有 Rust 服务、SQLite 站点 JSON、文件媒体库、管理员会话 Cookie 和写请求来源校验。无需新建服务或修改笔记正文存储。

## 实现清单

| 类型 | 方法与路径 | 处理内容 |
| --- | --- | --- |
| 新增 | `POST /admin/projects` | 创建一个项目并按 position 插入 |
| 新增 | `PUT /admin/timeline` | 按顺序全量替换经历列表 |
| 新增 | `PUT /admin/stack-groups` | 按顺序全量替换技术分组 |
| 扩展 | `PUT /admin/projects/{index}` | 原有更新、移动，增加稳定标识校验和封面保存、清除 |
| 扩展 | `GET /admin/workspace` 及所有返回 Workspace 的写接口 | 返回完整的 timeline、stackGroups 与扩展后的项目对象 |
| 扩展 | `GET /public/site` | 公开以上数据，继续过滤非公开的关联笔记 |
| 复用 | `POST /admin/media` | 使用原有单文件上传，返回完整 Workspace |
| 扩展 | `GET /media/{name}`、`DELETE /admin/media?name=…` | 扩展项目封面的公开读取条件和删除保护 |
| 复用 | `PUT /admin/profile` | 沿用既有个人资料请求，不能清空独立的经历、技术栈或项目 |

## 返回约定

管理端写操作成功时直接返回最新的完整 Workspace，HTTP 200，创建也可用 201。前端取响应替换工作台状态，随后重新拉取公开站点。不要包裹 `data`，也不要返回 204、单个对象或只有变更字段的结果。以下字段都在顶层。

| 字段 | 内容 |
| --- | --- |
| `entries`、`media`、`log`、`profile` | 保持现有结构。媒体数组元素为 `{ "name": "校园.webp", "url": "/api/v1/media/…"}`，返回真实可访问的 URL |
| `projects` | Project 数组，按站长设置的顺序返回 |
| `timeline` | TimelineItem 数组，结构见下方经历请求 |
| `stackGroups` | StackGroup 数组，结构见下方技术栈请求 |

公开端只在原有 PublicSite 上增加项目字段，保留 `profile`、`notes`、`popular`、`featured` 等字段。各列表没有数据时返回 `[]`。项目的 `featured` 是布尔值，与站点顶层推荐笔记数组 `featured` 独立。

## 1. 新增与编辑项目

`POST /api/v1/admin/projects` 请求示例。前端把新项目追加到末尾，以下示例假设已有三个项目。

```json
{
  "project": {
    "title": "课程表工具",
    "eyebrow": "",
    "description": "把课表导出为日历文件。",
    "highlights": ["支持按教学周导出", "支持课程提醒"],
    "tags": ["Rust", "Vue"],
    "featured": true,
    "coverUrl": "/api/v1/media/course.webp",
    "docsUrl": "/blog/bec8evii/",
    "sourceUrl": "https://example.org/course",
    "notes": ["/blog/bec8evii/"]
  },
  "position": 3
}
```

- 新增时不传 `slug`。服务端生成唯一、稳定、非空的路径标识，如 `project-a14bc9e8`。允许复用 slug 格式校验。新增 position 取值为 0 到原长度，含两端。空列表首次创建传 0。
- `title` 和 `description` 去首尾空白后必填。名称不可重复。保留 `eyebrow`，新增默认为空字符串。标签和成果为有序字符串数组，允许空数组。首条成果显示在列表。保留已有的 `notes`，前端新增时可省略，关联笔记继续沿用已有路径校验。
- `coverUrl`、`docsUrl`、`sourceUrl`、`notes` 和 `featured` 为可选字段。无封面时使用前端内置插画。文档允许站内绝对路径或 HTTP(S)，源码为 HTTP(S)，封面优先使用媒体库返回的 URL。沿用 `safe_link`，站内受管媒体必须存在。
- `PUT /api/v1/admin/projects/{index}` 也是上述完整项目和 position，project 还带有原项目的 slug。index 为移动前的零基序号，position 为移动后的最终序号，均小于原长度。先核对 slug 属于当前 index，再替换并移动。冲突返回 409，避免多窗口排序后改错项目。改名、排序、换封面均保持 slug 不变。
- PUT 采用完整替换。点击「恢复默认」后请求省略 `coverUrl`，服务端应清除旧引用。返回项目应出现在 `projects[position]`，保留媒体库返回的 URL 表示形式。仅上传图片不会改动已公开项目。
- 升级时为所有存量项目一次性补齐并持久化 slug。不要随读取、改名或排序重新生成。工作台通过已存在项目的 slug 判断该项目是否支持封面写入。旧项目文档 `/projects/hc089ddg/` 保持不变。其余档案由前端 `/projects/?project=<slug>` 展示。

## 2. 编辑经历

`PUT /api/v1/admin/timeline`

```json
{
  "timeline": [
    {
      "period": "2026.08 至今",
      "title": "TCL TV",
      "subtitle": "Android 应用开发实习",
      "description": "参与电视端应用开发。"
    },
    {
      "period": "2026.03 - 2026.06",
      "title": "校园工具开发",
      "subtitle": "独立开发",
      "description": "制作课表转换工具。",
      "projectSlug": "project-a14bc9e8"
    }
  ]
}
```

按传入顺序原样展示，时间为展示字符串，不转换成日期或重新排序。`period`、`title` 去空白后必填，`subtitle`、`description` 为字符串且允许空串。可选 `projectSlug` 必须对应已有项目，缺省时前端按经历标题与项目名称完全相同的规则自动关联。新增、删除、调整顺序都通过这一个接口提交。与 `profile.internship` 分开保存。

## 3. 编辑技术栈

`PUT /api/v1/admin/stack-groups`

```json
{
  "stackGroups": [
    { "title": "后端开发", "items": ["Java", "Spring Boot", "MyBatis"] },
    { "title": "应用与跨端", "items": ["Android", "Vue 3"] }
  ]
}
```

分组标题必填且不可重复，每组至少一个非空技术名称。前端按中英文逗号、顿号和换行拆分，移除首尾空白和重复项，按首次出现顺序提交。保留组和组内项目的顺序。

两个列表写接口均只改对应字段。明确提交空数组表示清空并隐藏公开页对应区域。缺少字段、null 或类型错误必须拒绝，不能当作清空处理。一次请求内校验全部通过后再写入。当前前端无版本号，全量列表按最后一次成功提交为准。

## 4. 封面上传与可见性

1. 选择或拖放图片时调用 `POST /api/v1/admin/media`。沿用 `multipart/form-data`，字段名 `file`，单文件上限 1,048,576 字节，支持 PNG、JPEG、WebP、GIF、AVIF。继续校验文件名、扩展名、解码结果及 MIME。同名返回 409，不覆盖。
2. 管理端从完整响应的 `media` 按文件名查找 `url`，立即预览。也可从图库选取已有资源。用户取消项目编辑时文件仍留在图库，不自动删除。
3. 创建或保存项目后，在 `GET /api/v1/media/{name}` 现有授权条件上增加“被公开项目 coverUrl 引用”。未被公开引用的上传图仍需管理员会话。使用现有 `managed_path` 识别配置的媒体前缀或站内路径，对文件名做一次百分号解码。不能按任意外部 URL 的同名文件授予公开读取权限。
4. 删除图片时同时检查笔记、头像、所有项目。仍被使用返回 409。换图或恢复默认后，仅在无其他引用时解除旧封面的保护和匿名读取权限。检查备份、导出和恢复流程是否保留 slug、封面及相关媒体。

## 错误和联调

错误沿用 `{ "code": "CONFLICT", "message": "项目名称已存在。" }`。沿用现有错误码，message 为可直接显示的中文。未登录或过期 401，来源校验失败 403，结构或参数错误 400/422，名称冲突、媒体占用或排序冲突 409，过大 413。新增路由未接入时 404/405 会提示暂不支持。校验失败时不修改其他数据、不写成功日志。

建议从 `src/main.rs` 的受保护路由组、`src/model.rs` 的 Project 与 Site、`src/admin.rs` 的 mutate、`src/db.rs` 的 workspace、`src/public.rs` 的 public_site、`src/media.rs` 的 fetch 和 remove 入手。复用现有写事务和操作记录。升级前备份数据库及媒体目录，在测试副本上验证。

- [ ] 老数据升级后所有项目 slug 唯一且重启后不变。检查旧文档链接、项目标签和关联笔记。
- [ ] 创建第一个项目和追加项目均成功。打开首页精选、项目页和分享链接，改名与排序后链接仍可用。
- [ ] 新增、修改、排序、删除经历和技术分组，保存后刷新工作台和关于页，对照内容与顺序。分别验证空数组和缺失字段。
- [ ] 上传中文文件名封面，登录预览、保存、匿名读取、引用保护、换图及解除引用均符合约定。用两个项目共享同一张图复测。
- [ ] 模拟未登录、重名、无效关联、过大图片、返回不完整和网络失败，确认无误报成功。其他管理写操作返回的 Workspace 也必须携带新字段。
