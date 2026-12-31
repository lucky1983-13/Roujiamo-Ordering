# 秦记肉夹馍 · 扫码点单前端演示

双击 `index.html` 即可开始。推荐使用最新版 Chrome 或 Edge 的普通窗口。无需安装依赖、联网或启动服务。若拿到的是压缩包，请先完整解压，保留文件夹结构。

## 演示流程

1. 在顾客端右上角点“老板端”，在新标签页打开 `admin.html`。也可直接打开这个文件。请让两个页面使用同一浏览器、同一用户配置和同一种打开方式。
2. 在老板端点“测试提示音”，确认设备能发声。该操作会一起开启新订单提醒。点“声音已开启”可静音。刷新或重开页面后请重新开启声音。首次点击“模拟新订单”也会尝试启用声音。
3. 回到顾客端，把数量加到 2，勾选“不要青椒”和“半肥半瘦”，备注“两个分开装”。单价 10 元，合计应为 20 元。
4. 点“提交订单”核对内容。此时尚未发号或通知老板。点“返回修改”可以继续调整，点“确认取号”后才会保存订单、生成取餐号，并同步到老板端。
5. 在老板端查看新订单、应付金额和数量统计，制作好后点“标记完成”。订单转到“已完成”，顾客端会提示到摊位取餐。待制作数量只含未完成的商品，全部商品数量包含已完成商品。
6. 关闭顾客页面，重新打开 `index.html`，点“我的订单”查看取餐号和制作进度。老板端创建的模拟样例只在老板端显示。
7. 点“模拟新订单”可连续测试排队。演示结束可点“清除演示数据”并确认。仅删除本演示的订单及凭证，保留下一次发号所需的计数器。

## 使用约定与限制

- “秦记肉夹馍”是演示店名。单笔可选 1 至 99 个，备注最多 80 个字符。所有选项作用于整单，如需逐个定制请写在备注里。再次点击可取消选择，同一组辣度或肥瘦选项互斥。
- 取餐号就是订单编号。顾客确认取号时正式提交订单并记录时间，老板端按这个时间从早到晚排列。支持 Web Locks 的浏览器使用跨标签页锁发号，旧浏览器附加随机后缀。
- 顾客取餐时使用老板原有的收款码付款，老板现场核对金额。网页不收款，也不判断或记录付款状态。“已完成”仅表示制作完成。
- 订单保存在浏览器 localStorage 中。数据随浏览器存储保留，清除站点数据或关闭全部隐私窗口可能丢失订单及编号进度。同一浏览器的顾客端共用订单历史。请勿填写真实敏感信息。
- 本地文件的存储共享取决于浏览器。若两页不能同步，请用同一 Chrome 或 Edge 普通窗口重新打开。手机布局可在电脑浏览器的移动设备模拟模式中查看。设备静音、锁屏、切至后台或浏览器限制可能影响声音和即时刷新。
- 此原型从顾客扫码后应看到的页面开始。未提供可供其他手机扫码的线上地址、跨设备同步、在线支付、后端、数据库、商户登录、服务器或域名配置。请勿直接用于营业收款。

## 文件结构

| 文件 | 用途 |
| --- | --- |
| `index.html` | 顾客点单、确认取号、取餐凭证和订单记录 |
| `admin.html` | 老板订单管理 |
| `css/style.css` | 桌面、手机及两端共用样式 |
| `js/shared.js` | 价格、订单存储、发号、状态更新、跨页同步和通用工具 |
| `js/customer.js` | 点单及确认取号流程 |
| `js/admin.js` | 排队、统计、提醒、模拟新单与清除数据 |
| `assets/` | 本地商品主图、店标与口味图标 |

## 图片素材

商品主图 `assets/roujiamo.png` 由内置 imagegen 工具生成，仅作演示。以下为生成时使用的完整提示词。

```text
Use case: photorealistic-natural
Asset type: edge-to-edge restaurant menu hero photograph, square composition.
Primary request: A beautiful mouthwatering, authentic Xi'an Chinese roujiamo 腊汁肉夹馍 in crisp natural light, one whole round flat toasted white Chinese baiji bread split horizontally packed with a generous thick layer of juicy coarsely chopped and shredded braised pork glistening with amber gravy, tiny bits of fresh chopped green chili mixed through. Characteristic concentric toasted ring on a floury ivory top crust, golden brown griddle marks and delicate flaky layers. Big tactile, appetizing. A second roujiamo partially visible, softly out of focus behind the first toward the top right. Rustic round dark wooden chopping board on a deep walnut tabletop, a few scattered crumbs. In the far upper left a cropped blurred small dark earthenware bowl of red chili oil. No hands, no text or lettering, no graphics.
Composition: square image. Low 3/4 closeup editorial food photography from 25 degrees above tabletop, see both top crust and generous filling facing camera. Center the main sandwich in the middle of the photo, width 88 percent of frame, center at x 50% y 48%, entire front sandwich visible with margins, the succulent pork in sharp focus at y 56%. Bottom quarter dark warm wood with a few crumbs, for later overlay. Soft directional warm sunlight from upper left skimming across the bread and juicy meat; rich dark brown shadows, natural color. Premium cookbook quality. Avoid western hamburger buns, sesame seeds, lettuce, onion, cheese, tomatoes, oversized herbs, eggs, cut halves, cartoon, plastic food, exaggerated steam, watermarks.
```
