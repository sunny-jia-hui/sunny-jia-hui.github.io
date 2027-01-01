---
title: "Grok 5 和 River-1-Base：22 万块 GPU 对 4 个人"
date: 2027-01-01
description: "同日发布的两个模型把训练账本摊开了：22 万块 GPU 对 4 个人。"
tags: ["Grok","开源模型","行业观察"]
cover: /images/2027-01-01-grok5-river-1-base/cover.png
---

昨晚跨年，我没守着晚会，蹲在电脑前刷发布，结果被两份训练账单吸住了。

同一天，两拨人交了两份作业。一边是 SpaceXSI（改名前叫 xAI），放出了闭源的 Grok 5 测试版：1.8 万亿参数的循环 Transformer，100 万亿 token，22 万块 GB300 GPU，训了 11 天，马斯克说 12 月 12 日才开跑。另一边，一家叫 River 的公司把 River-1-Base 的权重挂上了 Hugging Face：2.66 万亿参数的 MoE，每个 token 激活 52.8B，1M 上下文，15.42T token，2,304 块 GB300，4 个人，前后约 60 天，约 138 万 GPU·小时，按每小时 5.45 美元算，成本约 750 万美元。

我把这两行数字并排看了半天，冒出来的第一个问题跟「谁更强」关系不大：显卡差了快一百倍，能力到底差多少？

## 两本账

Grok 5 这一侧，官方顺手公开了几个平时不太见光的数字：GB300 NVL72 每个机架额定功率 136 千瓦，训练时中位机架跑到额定的 86%，下一代模型已经到 91%。它是第一个跑在自家新写的 C++ 训练栈上的模型，推理引擎把单卡吞吐做到 Grok 4.7 的 5 倍。API 每百万输入 2 美元、输出 6 美元，测试期五折；上下文 50 万 token，百万的版本说是在路上。激活参数是多少，没讲，有人拿算力倒推，说这数字更像稀疏结构。

River 这一侧的账本细到让人犯嘀咕：2,304 块 GB300，4 个人的团队，大约 60 天，57.3% 的 BF16 等效 MFU，训练栈是 Rust + CUDA 自己写的；62 层全是潜空间 MoE，1,536 个路由专家每 token 激活 16 个，外加 2 个共享专家和一个 235B 的 Engram 条件记忆。权重 5.32 TB，254 个分片。

<figure>
  <img src="/images/2027-01-01-grok5-river-1-base/fig-1.png" alt="两份训练账单对比：Grok 5 用 22 万块 GB300 训 11 天，River-1-Base 用 2,304 块 GB300、4 个人、约 60 天、约 750 万美元" />
  <figcaption>图 1：2026 年 12 月 31 日同一天发布的两份训练账单</figcaption>
</figure>

第一次翻 River 的模型卡，我心里想的是「这不合理吧」。4 个人、60 天、750 万美元，训出一个参数比 Grok 5 还大的开源模型。转念一想，这份漂亮账本记的只是预训练这一笔。

## base 模型不是产品

River-1-Base 是纯 base 模型，没做过 instruct 对齐，不能直接拿去对话。官方自评 SWE-bench Verified Func 59.91%、MATH 82.18%，对照组的 DeepSeek V4 Pro Base 是 44.40% 和 71.24%；独立评测还没有，OpenRouter 上能直接用的 instruct 版本，大家也在等。5.32 TB 的权重，下载是一回事，塞进自己的卡里跑起来是另一回事。许可证挺宽松，可商用、可微调、可蒸馏，但要求衍生模型名字里带「River」，跟 OSI 意义上的开源不是一回事。

我上一篇说「便宜够用的模型把真活儿接走了」，说的是开箱就能用的模型。River-1-Base 现在站在那扇门外面：预训练这一课交卷了，后训练那一半才是把 44 分变成能干活的关键。Grok 5 那 22 万块 GPU 的 11 天，可能只是整张账单的第一行，后面的 RL、合成数据、评测、产品化，才是真正拉开差距、也真正烧钱的地方。所以我不觉得「750 万美元造出前沿模型」是个成立的结论，更愿意把它读成「预训练这一段的门槛在往下掉」。

## 榜单上的第四名，和它没说的分数

再看 Grok 5 的成绩单。Artificial Analysis 的智能指数给了 60 分，比 Grok 4.7 的 34 分涨了 26 分；注意，参数还从 2.1T 减到 1.8T，少了 14%，靠的是循环 Transformer 把同一组层反复跑，用次数换深度。60 分在榜上是第四：Claude Opus 5.6 是 65 分，Claude Fable 5.2 是 62 分，GPT-6.3 Astra 是 61 分，Gemini 4 Neon 的 59 分被它压在后面。

有中文媒体的标题直接写「登顶全球第一」，依据是 SpaceXSI 自己发的那张表：TeslaBench 85.3% 第一，CodeBench 4.1 是 67.5%，跟 Astra 的 67.7% 基本打平，AA-Briefcase（agent 知识工作）1,822 Elo 也是第一。同一张表里，HLE-Diamond 是 60.2%，Opus 5.6 是 75.9%；Terminal-Bench 4.1 是 67.7%，落在 Opus 的 73.7% 后面。

<figure>
  <img src="/images/2027-01-01-grok5-river-1-base/fig-2.png" alt="Grok 5 成绩单对比：AA 智能指数 60 分排第四，TeslaBench 85.3% 第一，HLE-Diamond 60.2% 落后于 Opus 5.6 的 75.9%" />
  <figcaption>图 2：独立榜单和自评基准，两个都是真的，看引哪一句</figcaption>
</figure>

我的读法很土：工程基准第一和综合指数第四，两个都是真的，看你引哪一句。发布会的表都是挑过的，挑到的地方自然就是它的长处，没挑的也不代表不存在。马斯克那句「通往第一的清晰路径」我反倒有点好感，他说的是路径，没把第四名说成冠军。落到选型，我会这么用它：工程和 coding 类的任务放进候选池，长链推理、硬骨头先给 Opus 5.6 或 Astra；beta 期五折的 2/6 美元，对 agent 长循环是笔实惠账，但还得等独立验证补上来。

## 2027 年我盯的两件事

第一件是「摊开账本」会不会变成习惯。以前训练成本是各家藏得最深的东西，这次 Grok 5 公开了机架功率利用率，River 直接把 GPU·小时和每小时租金写了出来。我希望以后的模型卡里除了跑分，也把训练用了多少算力、花了多少钱、后训练占了多少写清楚，这才是「单位任务成本」这几个字的分母。

第二件是效率。1.8T 靠循环 Transformer 涨了 26 分，River 用 52.8B 激活参数撑起 2.66T。2026 年最后这几个月，好几家的发布都在讲同一件事：光堆参数的钱，越来越不好赚了。当然，马斯克那边也顺嘴说了 3.6T 的模型已经在训，堆参数这一头的钱并没有停。两条路都还在跑，明年看谁的曲线更陡。

顺便说一句，这两家的发布我还都只在公告和报道里看到，没亲手跑过一次。Grok 5 是闭测，连 Simon Willison 都说没拿到访问权限；River-1-Base 我先放进书签，等哪天 OpenRouter 上出了 instruct 版再下判断。评价一个自己没用过的东西，能写的只有账面上的东西，这点自知之明还是要有的。

2027 年第一天，我押的是：大家会慢慢习惯看每家交出来的账本，而不只盯着那个漂亮的百分号。

**参考：**

- [SpaceXSI：Introducing Grok 5](https://spacexsi.com/news/grok-5)
- [Simon Willison：Grok 5 and River-1-Base](https://simonwillison.net/2026/Dec/31/grok-5-river-1/)
- [SiliconANGLE：SpaceXSI opens Grok 5 beta, claiming top results on SpaceX and Tesla engineering tests](https://siliconangle.com/2026/12/31/spacexsi-opens-grok-5-beta-claiming-top-results-on-spacex-and-tesla-engineering-tests/)
- [AI/TLDR：River-1-Base — an open 2.66T MoE base model](https://ai-tldr.dev/releases/river-ai-river-1-base/)
- [网易：马斯克新年第一炸，Grok 5 震撼发布！RSI 登顶全球第一](https://www.163.com/dy/article/LFHTJK0I0511ABV6.html)
- [IT之家：SpaceXSI 开年炸场！Grok 5 模型测试版上线](https://m.ithome.com/html/1050682.htm)
