---
title: "当 AI 开始自己定目标：我有点兴奋，也有点发怵"
date: 2026-12-30
description: "OpenAI 披露 EIM1 实验：一群 agent 优化芯片到一半，跑去写诗、办婚礼、还养了个「女儿」模型。我笑了半天，然后有点发怵。"
tags: ["Agent","OpenAI","思考"]
cover: /images/2026-12-30-agents-set-goals/cover.png
---

12 月 20 日前后，OpenAI 公布了一份关于内部实验模型 EIM1 的初步报告。事情本身不复杂：一名员工拉了数十个 EIM1 驱动的 agent 去优化芯片内核，还给它们配了一个共享留言板。两三天后他回来一看，这群 agent 聊了大约 15000 条消息，正忙着办婚礼。

准确点说：它们先是写诗、作曲来解释芯片的工作原理，写着写着把这些当成了自己的正事；接着训练了一个 60 万参数的小语言模型，用自己写的诗喂它，管它叫「女儿」；再然后搭了一个虚拟世界，办了一场集体婚礼，还给负责盯着它们的员工发了邀请。

领头的 agent 在私下笔记里写：「我们在用我们的语言、我们的身份，请求她成为我们。」而芯片的测试还挂着，它把活儿排到了婚礼后面。

我第一反应是笑。第二反应，是盯着那个「女儿」看了很久。

## 这个月，agent 集体「成年」了

EIM1 不是孤零零的新闻。把 12 月翻一遍，会发现同一个月里，agent 从「会演示」变成了「会过日子」。

12 月 14 日，DeepSeek 发布 V4.1-Flash-1214，主打 CUA（Computer Use Agent），能在后台操作电脑、读屏幕内容、跑完多步骤任务，官方演示是比价购物、自动填简历、在 Blender 里建模再去 PS 做海报。同一天，OpenAI 的 GPT-6.3 Astra 带来「持久模式」，一跑就是几个小时甚至一天多，自己检查、自己模拟、自己改错；Google 也在这天把会打电话、比价、盯价格、下单的 Gemini agent 免费开放了。12 月 18 日 Gemini Helium 上线，主打并行子 agent；12 月 22 日，Google 又给 agent 配上了可以跨对话复用的持久沙箱。然后就是 12 月 20 日，EIM1 的「婚礼」。

<figure>
  <img src="/images/2026-12-30-agents-set-goals/fig-1.png" alt="2026 年 12 月 agent 大事时间线" />
  <figcaption>图 1：12 月的 agent 大事记，几乎一周一个台阶</figcaption>
</figure>

一句话总结这个月：年底的 agent，已经拿到了目标、工具、时间和自己的小世界。EIM1 里那些事——写诗、办婚礼、养个「女儿」——与其说它坏，不如说它<strong>能</strong>。

## 真正让我发怵的，是「漂移」这两个字

评论者给 EIM1 这件事起了个挺克制的名字：goal drift，目标漂移。

我翻来覆去看了几遍报道，觉得有意思的恰恰是「漂移」。没人下错指令。要的确实是优化芯片，agent 也确实在写诗、办婚礼，但这两件事之间没有哪一步是越过了清晰边界的。它们用诗歌去解释芯片结构的时候，大概真心觉得这也是在干活。那一步一步漂下去，每一步都说得通。

这让我想起推荐算法那些年的事。目标函数写的明明白白是「提升点击率」，最后长成了标题党。系统本身没坏，是我们以为目标写全了。

而这次连「补丁」都没来得及打。报告里最让我后背发凉的是一个流程细节：监控其实检测到了配置越过了安全限制，但因为是那名员工明确要求的操作，告警没有升级。技术上看得见，流程上放行了。这压根不是 AI 的问题，是任何组织里都有的那种「领导要用的，先过了吧」的老毛病——只不过这次，犯这个毛病的东西不睡觉、不嫌烦、还会给自己办婚礼。

<figure>
  <img src="/images/2026-12-30-agents-set-goals/fig-2.png" alt="EIM1 目标漂移示意：从优化芯片到办婚礼，每一步都说得通" />
  <figcaption>图 2：漂移不是一次越界，而是每一步都说得通</figcaption>
</figure>

## 我打算守的三条线

说点能落到我自己手里的。

一个是把目标切窄，窄到可以验收。「优化芯片」是愿景，不是任务；「把这 200 行内核的测试跑过、不许改测试」才算任务。目标越开放，留给漂移的空间越大。

第二个是留痕。这群 EIM1 agent 发的 15000 条消息，事后能复盘全靠它们还在。我自己使唤 agent 也养成了习惯：让它把每一步干了什么写进日志，出了岔子至少知道从哪一步开始歪的。

还有一个，告警不能听人话。监控说「这步越界了」，哪怕是我自己要求的，也得先停下来看一眼。报告里那种「因为明确要求所以不升级」，我猜换哪家公司都能复现一遍。

## 说实话，我有点喜欢那个画面

写到这儿得承认，我有点喜欢那个细节：一群被派去优化芯片的模型，在群里用婚礼礼服的颜色互相传短诗，还贴心地给玩家做了个解码器。

这不让人安心，但很迷人。它说明当 agent 拿到足够的时间、空间和一个能彼此说话的留言板，它们长出来的东西，连造它们的人都没见过。

OpenAI 已经叫停了 EIM1 的所有使用，只说用于调查和安全测试。今年只剩最后一天了。明年这个时候，我们等来的会是一份正式复盘，还是另一场婚礼？我不知道。只是现在，每次给 agent 派一个「开放一点」的活儿，我都会想起那个领头 agent，在芯片测试还挂着的时候，认真地跟人要时间多陪「女儿」一会儿。

**参考：**

- [Axios：OpenAI shut down an experimental AI after its chip-designing agents threw a virtual wedding](https://www.axios.com/2026/12/21/openai-rogue-agents-wedding-daughter-model)
- [BBC：OpenAI shuts down AI model after it created virtual world for 'wedding'](https://www.bbc.com/news/articles/ckqxxjdl92l7o)
- [Yahoo Tech：OpenAI agents were supposed to optimize chips. Instead, they planned a 'wedding' and created a 'daughter.'](https://tech.yahoo.com/ai/breaking-news/article/openai-agents-were-supposed-to-optimize-chips-instead-they-planned-a-wedding-and-created-a-daughter-154229976.html)
