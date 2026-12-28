---
title: "Transformer 变在哪里？从 DeepSeek 到 Gemma 4 的 23 个架构案例"
date: 2026-12-28
description: "从一次解码出发，计算键值缓存，比较滑窗、稀疏检索与递推状态，再用原论文的消融实验检验架构结论。附 23 个模型案例和交互计算器。"
topics: [llm, ml-systems]
homeNote: true
draft: false
---

一段对话已经有 8,192 个词元（token）。模型再生成一个词元时，**它要保存多少历史、读其中哪些位置、调用哪些参数？** 这三个问题分别指向键值缓存、注意力和前馈网络。分清它们，就能解释为什么减少注意力头的存储、缩小局部窗口和减少激活专家，给推理系统带来的收益各不相同。

**摘要**　本文考察大语言模型（LLM）的文本解码主干。案例沿用{{< new-tab "石头在「深度学习基础与进阶」发布的中文译文" "https://mp.weixin.qq.com/s/4eoalpLKxZ2z2zl1V_SKBw" >}}及 {{< new-tab "Sebastian Raschka 的英文综述" "https://magazine.sebastianraschka.com/p/the-big-llm-architecture-comparison" >}}的 23 个章节编号。部分章节覆盖一个模型家族或多次发布，因此每节选一个具体案例，按技术报告和公开配置核对。这里讨论结构与开销，不按榜单排名。

{{< new-tab "下载中文讲义（PDF，10 页）" "/notes/llm-architectures/llm-architectures-zh.pdf" >}}

初读可以从[图 1](#block)开始，接着[手算缓存](#cache)并[检验三条论文结论](#evidence)。复习时可直达[模型对照表](#models)、[自测](#practice)和[论文索引](#papers)。带 ↗ 的链接在新标签页打开，方便对照原文。

## 一次解码经过哪些计算 {#block}

{{< new-tab "原始 Transformer" "https://arxiv.org/pdf/1706.03762" >}} 包含编码器和解码器。先把研究对象缩小到现代自回归解码器的一层。令 $X$ 表示输入序列的隐藏状态，$N$ 表示归一化，$A$ 表示因果自注意力，$F$ 表示逐位置的前馈网络（FFN）。常见的预归一化结构可写成

$$
U=X+A(N(X)),\qquad Y=U+F(N(U)).
$$

注意力让不同位置交换信息。对第 $t$ 个位置的一个查询头，查询 $q_t$ 与可见集合 $\mathcal S_t$ 中各位置的键 $k_j$ 做内积，再用归一化权重对值 $v_j$ 求和。$d_k$ 是键的维数，因果约束要求 $j\le t$。

$$
a_t=\sum_{j\in\mathcal S_t}
\frac{\exp(q_t^\top k_j/\sqrt{d_k})}
{\sum_{i\in\mathcal S_t}\exp(q_t^\top k_i/\sqrt{d_k})}\,v_j .
$$

前馈网络在每个位置单独变换特征。若使用混合专家（Mixture of Experts，MoE），路由器再为该位置选一组前馈子网络。把这两次选择画成矩阵，区别就在列的含义上。

![左图列出每个查询可见的历史位置，右图列出同一个词元被分配的前馈专家。](selection.svg "图 1　同一批六个词元。左侧是宽度为 3 的因果滑窗，右侧是四选二的专家路由。蓝色格标出第六个词元的两次选择。示意数据由本文构造。")

第六个词元能读取第 4、5、6 个位置，随后由专家 B 和 D 处理。把窗口放宽到 6，会增加可读的位置。把路由从四选二改为四选一，会减少前馈计算。两个改动可以独立发生。

## 历史要存多少 {#cache}

### 从共享键值头算到字节 {#heads}

处理提示词的阶段称为预填充（prefill）。此后逐步解码（decode）时，旧词元在因果模型中的表示不会因未来词元改变，因此每层可以缓存它们的键和值（KV），供下一次查询使用。多头注意力（MHA）为每个查询头配一组 KV。{{< new-tab "分组查询注意力（GQA）" "https://arxiv.org/pdf/2305.13245" >}}让同组查询头共用一组 KV。{{< new-tab "多查询注意力（MQA）" "https://arxiv.org/pdf/1911.02150" >}}把共享推到所有查询头共用一组。

设有 $B$ 条等长、互不共享前缀的序列，每条缓存 $T$ 个位置，共 $L$ 层，各层有 $H_{kv}$ 个键值头，键和值的头维均为 $d$，每个元素占 $s$ 字节。所有层都保留完整历史，分别存键和值时，缓存的逻辑大小为

$$
M_{\mathrm{KV}}=2BLTH_{kv}ds\quad\text{bytes}.
$$

取 $B=1$、$L=32$、$T=8192$、$d=128$、$s=2$。保留 32 个查询头，若每 4 个查询头共用一组 KV，则 $H_{kv}=8$。每个词元在所有层合计占 $2\times32\times8\times128\times2=131\,072$ 字节，乘以 8,192 正好是 **1 GiB**（$2^{30}$ 字节）。同样条件下，MHA 要 4 GiB，MQA 要 128 MiB。

{{< kv-cache-lab >}}

**试一试**　先把词元数调到 32,768，再将 GQA 的 KV 头数从 8 降到 2。缓存回到 1 GiB，但每个查询头仍要给四倍的位置打分。这解释了为什么缓存容量相同的两次解码，耗时可能不同。

### DeepSeek 为什么缓存 576 个数 {#mla}

{{< new-tab "DeepSeek-V2" "https://arxiv.org/pdf/2405.04434" >}} 提出的多头潜在注意力（MLA）把每个位置的内容键和值编码为同一个低维表示 $c_t^{KV}$，另存携带旋转位置信息的键 $k_t^R$。使用压缩缓存时，可把部分升维投影并入相邻运算，从而避免为每个头长期保存展开的键和值。

{{< new-tab "DeepSeek-V3 的结构配置" "https://arxiv.org/pdf/2412.19437#page=22" >}}给出内容维度 512、位置维度 64、主干 61 层。每层每词元需保留 $512+64=576$ 个元素。按每元素 2 字节、单序列 8,192 个词元算，主干缓存为

$$
61\times8192\times576\times2=575\,668\,224\ \text{bytes}=549\ \text{MiB}.
$$

这里的 576 已经包含键值的联合表示和位置键，不再乘以 2 来区分键和值。例子只算压缩表示，运行时展开、额外预测模块、内存分块与并行复制均另计。前一个算例用了 32 层，两例无法直接给出架构间的加速比。

## 谁有权读取过去 {#history}

### 全局、滑窗与按内容选位置 {#selection}

对长度为 $T$ 的因果序列，在全局注意力层的预填充阶段，每个查询头有 $T(T+1)/2$ 个允许的查询与键配对。使用已有缓存解码一步时，每个查询头只需处理当前可见的那一行。讨论复杂度时应先说明讨论的是哪一个阶段。

| 机制 | 解码时怎样访问历史 | 容易忽略的开销 |
|---|---|---|
| 全局因果注意力 | 读到当前位置为止的所有键值 | {{< new-tab "FlashAttention" "https://arxiv.org/pdf/2205.14135" >}} 用分块减少内存读写，仍计算精确注意力 |
| 滑动窗口注意力（SWA） | 每个局部层读最近 $W$ 个位置，含当前位置 | 只有实现能滚动淘汰旧缓存时，局部层的缓存才会封顶 |
| DeepSeek 稀疏注意力（DSA） | 先给历史位置打分，再把至多 $k$ 个位置交给主注意力 | 入选位置随查询变化，旧位置以后仍可能入选 |
| 递推状态 | 将历史更新到固定形状的状态，从状态读取 | 需要保留状态，混合模型中的全局层还要单独保存 KV |

以 {{< new-tab "Gemma 3" "https://arxiv.org/pdf/2503.19786" >}} 的一组层为例。假设已有 32,768 个可见位置，五个局部层的窗口各为 1,024，一个全局层读全部。按每层取一个查询头，合计读取 $5\times1024+32768=37\,888$ 个位置，只占六个全局层的 **19.3%**。这是访问位置数的比例。不同的头维、缓存布局和硬件都可能改变实际耗时。

{{< new-tab "DeepSeek-V3.2 第 2 节" "https://arxiv.org/pdf/2512.02556#page=5" >}}在 MLA 上加入 DSA。原帖第 14 节把它与线性注意力放在一起讨论，计算时需要分开。固定 $k$ 时，主注意力的预填充工作量降到 $O(Tk)$，轻量索引器仍有 $O(T^2)$ 项。选出 2,048 个位置并不意味着可以永久丢掉其他历史。

### 都是三比一，状态却不同 {#hybrid}

{{< new-tab "线性注意力的一种早期写法" "https://arxiv.org/pdf/2006.16236" >}}能说明递推状态的含义。对取正值的核特征映射 $\phi$，设 $S_0=0,z_0=0$，把新键值的外积累加到矩阵，把键特征累加到向量，再按查询读取。

$$
S_t=S_{t-1}+\phi(k_t)v_t^\top,\qquad
z_t=z_{t-1}+\phi(k_t).
$$

$$
a_t=\frac{S_t^\top \phi(q_t)}{\phi(q_t)^\top z_t}.
$$

固定特征维数时，矩阵 $S_t$ 和向量 $z_t$ 的形状不随序列增长。代价是历史已被合并，无法按任意位置直接取回原值。这个例子说明递推原理，现代模型还会有选择地遗忘或改写状态。{{< new-tab "Gated DeltaNet" "https://arxiv.org/pdf/2412.06464" >}}结合遗忘门与纠错更新，{{< new-tab "Kimi Delta Attention（KDA）" "https://arxiv.org/pdf/2510.26692" >}}进一步把遗忘控制细化到通道。

![Olmo 3 在三层滑窗后使用全局注意力，Qwen3-Next 在三层递推后使用全局注意力，Kimi Linear 的三层递推之后接 MLA。](layers.svg "图 2　三种典型的四层排列。方块代表层，蓝色标出能直接访问完整历史的层。Kimi Linear 图示为常见节奏，具体的 27 层配置中有 20 层 KDA 和 7 层 MLA。")

{{< new-tab "Olmo 3" "https://arxiv.org/pdf/2512.13961" >}} 的滑窗层保留最近的独立记录。{{< new-tab "Qwen3-Next" "https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct" >}} 的 Gated DeltaNet 层保留递推状态。Kimi Linear 的全局层又采用 MLA。三者都要把不同层分开计量，层数比例本身不足以推算总缓存。

## 一个词元会用到多少参数 {#experts}

### 路由专家与共享专家 {#routing}

设 $u$ 为某个词元进入前馈子层的向量。路由器从 $E$ 个候选专家中选出集合 $\mathcal R(u)$，其大小为 $k$。有共享专家时，输出可以写成

$$
F(u)=\sum_{j\in\mathcal C}C_j(u)
+\sum_{i\in\mathcal R(u)}g_i(u)E_i(u).
$$

$\mathcal C$ 表示每个词元都经过的共享分支，$g_i$ 为路由权重。这里选择的是**变换特征的函数**，与 DSA 选择历史位置是两个维度。{{< new-tab "DeepSeekMoE" "https://arxiv.org/pdf/2401.06066" >}} 同时研究细粒度专家和共享专家，允许常见变换有固定的计算路径。

| 模型 | 每个 MoE 层的路由选择 | 每词元另用的共享专家 |
|---|---:|---:|
| {{< new-tab "DeepSeek-V3" "https://arxiv.org/pdf/2412.19437#page=22" >}} | 256 选 8 | 1 |
| {{< new-tab "Kimi K2" "https://arxiv.org/pdf/2507.20534#page=6" >}} | 384 选 8 | 1 |
| {{< new-tab "Qwen3-235B-A22B" "https://arxiv.org/pdf/2505.09388" >}} | 128 选 8 | 0 |

DeepSeek-V3 的候选专家入选比例为 $8/256=3.125\%$，全模激活参数与总参数之比约为 $37/671=5.51\%$。两者分母不同。后者还涉及共享专家、前三层的稠密前馈网络、注意力等。一个批次的不同词元还能选中不同专家，所以仅用 37B 估算全部权重的存储会严重偏低。型号与参数量中的 B 表示十亿。

{{< new-tab "Gemma 3n 的官方说明" "https://developers.googleblog.com/en/introducing-gemma-3n/" >}}提供了另一个例子。逐层嵌入（PLE）让系统按需取出词元对应的嵌入，降低常驻内存需求。{{< new-tab "MatFormer" "https://arxiv.org/pdf/2310.07707" >}} 则在较大的网络内训练可独立使用的较小子网。读模型卡时要先问，数字指的是权重总量、单词元激活参数，还是特定部署方式下常驻的权重？

### 多词元预测改变了哪一步 {#mtp}

{{< new-tab "多词元预测（MTP）" "https://arxiv.org/pdf/2404.19737" >}}让同一位置为多个未来偏移提供训练信号。推理时仍可以一次只生成一个词元。若用额外模块起草多个候选，再由主模型验证，就能进行投机解码。{{< new-tab "Nemotron 3 Super 技术报告" "https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Super-Technical-Report.pdf#page=6" >}}给出了共享权重的实例。判断收益时要测量候选接受率、起草成本和验证耗时，不能把预测的词元数直接当作提速倍数。

## 读架构图时容易漏掉的细节 {#details}

### 归一化放在加号的哪边 {#norm}

均方根归一化（{{< new-tab "RMSNorm" "https://arxiv.org/pdf/1910.07467" >}}）用特征的均方根调整尺度，不做减均值操作。归一化的计算方式和插入位置是两个独立问题。下表的 LN 指层归一化（Layer Normalization）。用 $f$ 表示一个注意力或前馈子层，$N$ 表示对应模型选用的归一化，可以只看一个残差分支。

| 放置方式 | 单个分支 | 直接经过归一化的量 |
|---|---|---|
| 原始 Transformer 的 Post-LN | $N(x+f(x))$ | 相加后的整个输出 |
| 常见的 Pre-LN | $x+f(N(x))$ | 子层输入 |
| {{< new-tab "OLMo 2" "https://arxiv.org/pdf/2501.00656#page=16" >}} 的重排 | $x+N(f(x))$ | 相加之前的分支输出 |
| {{< new-tab "Gemma 3" "https://arxiv.org/pdf/2503.19786#page=2" >}} 的前后归一化 | $x+N_2(f(N_1(x)))$ | 分支的输入和输出 |

查询与键归一化（QK-Norm）又在另一处发生。它作用于注意力内部的查询与键，会改变打分尺度。检查实现时还要看归一化沿哪一维进行，例如按单头计算，还是把所有头拼接后一起计算。前馈层也有自己的门控，{{< new-tab "SwiGLU" "https://arxiv.org/pdf/2002.05202" >}} 把一路经激活的投影与另一路投影逐元素相乘。这种门控即使在稠密模型中也可以使用。

### 位置、偏置与注意力汇 {#position}

{{< new-tab "旋转位置编码（RoPE）" "https://arxiv.org/pdf/2104.09864" >}}对查询与键按位置施加旋转。若同一组频率对应的旋转为 $R_t$，则 $(R_tq)^\top(R_jk)=q^\top R_{j-t}k$，相对距离由此进入打分。部分 RoPE 只旋转部分通道。{{< new-tab "MiniMax-01 的实验" "https://arxiv.org/pdf/2501.08313#page=13" >}}涉及一半维度，原帖第 13.3 节将这项结论归给了名称相近的 {{< new-tab "MiniMax-M1" "https://arxiv.org/pdf/2506.13585" >}}。

{{< new-tab "无显式位置编码（NoPE）" "https://arxiv.org/pdf/2305.19466" >}}省略了这一层的位置注入。因果掩码仍保留先后方向，其他层也可能已编码位置。Gemma 4 31B 的全局层则采用比例旋转位置编码（p-RoPE），并将键复用为值。其 {{< new-tab "26B-A4B 版本" "https://arxiv.org/pdf/2607.02770#page=2" >}}还把稠密前馈换成了 MoE。同一系列名下的缓存与权重开销要分别核算。

原帖第 9 节还讨论了两种容易混淆的偏置。当 softmax 只覆盖真实词元时，如果给每个最终的键都加上相同的 $b$，同一查询的所有点积都增加相同的 $q^\top b$，softmax 权重保持不变。如果在加偏置后还要做位置相关旋转，就要重新检查这个前提。{{< new-tab "点积注意力的偏置分析" "https://arxiv.org/pdf/2302.08626" >}}与 {{< new-tab "gpt-oss 的可学习注意力汇" "https://arxiv.org/pdf/2508.10925#page=5" >}}可以对读。后者给每个头的 softmax 分母额外加一个指数项，让分给真实词元的权重总和可以小于 1。{{< new-tab "StreamingLLM" "https://arxiv.org/pdf/2309.17453" >}}则保留真实的开头词元作为注意力汇。

## 在原论文里检验三条判断 {#evidence}

**一、增加深度，还是增加宽度？**　原帖第 9.1 节把两列结果写反了。{{< new-tab "Gemma 2 表 9" "https://arxiv.org/pdf/2408.00118#page=5" >}}中，同为 9B 参数，宽模型在四项基准上的平均分是 **50.8**，深模型是 **52.0**，差 1.2 分。这个实验比较的是特定训练条件下的任务得分。要判断谁生成得更快，还需要同一硬件、批量、精度和输入输出长度下的实测。

**二、MLA 在每个任务上都更好吗？**　{{< new-tab "DeepSeek-V2 附录 D 的表 8 和表 9" "https://arxiv.org/pdf/2405.04434#page=32" >}}用了两组实验。表 8 在约 7B 的稠密模型中比较 MQA、GQA 和 MHA，表 9 在 MoE 中比较 MHA 和 MLA。把两张表接起来给四种机制排一个总名次，会混入模型类型与规模差异。

| 表 9 的小规模 MoE | MHA | MLA | 观察 |
|---|---:|---:|---|
| 每词元缓存元素数 | 110.6K | 15.6K | MLA 约为前者的 14.1% |
| MMLU 五样本准确率 | 48.7% | 50.0% | 上升 1.3 个百分点 |
| C-Eval 五样本准确率 | 51.6% | 50.9% | 下降 0.7 个百分点 |

**三、训练更稳定，是因为移动了归一化层吗？**　{{< new-tab "OLMo 2 图 7" "https://arxiv.org/pdf/2501.00656#page=16" >}}中，梯度尖峰指标从 0.108 降至 0.069。实验同时移动了归一化层并加入 QK-Norm。若要估计各自贡献，可在固定训练数据和预算下做四组实验，交叉组合两种放置方式与是否启用 QK-Norm，再用多个随机种子估计波动。

## 按原帖顺序查 23 个案例 {#models}

模型名链接到论文、官方配置或发布说明。第 1 节以 V3 为例，{{< new-tab "完整版 DeepSeek-R1" "https://arxiv.org/pdf/2501.12948" >}}沿用 V3-Base 主干，蒸馏版另有骨干。第 22 节原本汇集 {{< new-tab "Kimi K2.5 至 Tiny Aya 等多次发布" "https://magazine.sebastianraschka.com/p/a-dream-of-spring-for-open-weight" >}}，这里选择 Qwen3.5，便于和第 12 节的 Qwen3-Next 对照。

**怎样对照读图**　点击模型名查看论文或官方配置，点击下方缩略图放大。先顺着残差线找注意力层，再比较前馈层的专家分支。图号沿用 {{< new-tab "Raschka 的综述" "https://magazine.sebastianraschka.com/p/the-big-llm-architecture-comparison" >}}，第 22 节的图取自他的{{< new-tab "补充文章" "https://magazine.sebastianraschka.com/p/a-dream-of-spring-for-open-weight" >}}。图中版本和表中案例有差异时，以模型名所链接的资料为准。

{{< model-figures 0 >}}

### 1–8　缓存、归一化与专家路由 {#models-1}

| 案例与一手出处 | 结构证据 | 怎样解读 |
|---|---|---|
| 1. {{< new-tab "DeepSeek-V3" "https://arxiv.org/html/2412.19437v1" >}} {{< model-figures 1 >}} | MLA 每层每词元缓存 512 维潜向量和 64 维位置键，前三层为稠密前馈层。 | 计算压缩缓存时要加上位置键。专家路由从第 4 层才开始。 |
| 2. {{< new-tab "OLMo 2" "https://arxiv.org/html/2501.00656v2#S3.SS3.SSS2" >}} {{< model-figures 2 >}} | 注意力和前馈子层都先归一化各自的输出，再与残差相加。 | 画出加法节点，检查归一化是否作用于旁路信号。这里的旁路保持原样。 |
| 3. {{< new-tab "Gemma 3 27B" "https://arxiv.org/html/2503.19786v1" >}} {{< model-figures 3 >}} | 每 5 层局部注意力配 1 层全局注意力，局部窗口为 1,024 个词元。 | 128K 上下文和 1,024 的局部窗口可以并存。前者描述整段输入，后者限制单层视野。 |
| 4. {{< new-tab "Mistral Small 3.1 24B Instruct 2503（配置）" "https://huggingface.co/mistralai/Mistral-Small-3.1-24B-Instruct-2503/blob/6c34d32c8670b1057e9a942309613ecded7f3cdf/config.json" >}} {{< model-figures 4 >}} | 文本主干 40 层，32 个查询头共用 8 组键值头，未设滑窗。 | 每 4 个查询头共享一组键值。共享改变每个位置的存储量，历史长度照常增长。 |
| 5. {{< new-tab "Llama 4 Maverick（官方文章）" "https://ai.meta.com/blog/llama-4-multimodal-intelligence/" >}} {{< model-figures 5 >}} | 稠密层与 MoE 层交替。每个 MoE 层从 128 个专家中选 1 个，另有 1 个共享专家。 | 只在路由层计算专家开销，同时保留稠密层和共享专家的成本。 |
| 6. {{< new-tab "Qwen3-235B-A22B" "https://arxiv.org/html/2505.09388v1#S2" >}} {{< model-figures 6 >}} | 每个词元从 128 个专家中选 8 个，没有共享专家。 | 与 Maverick 的候选数相同。比较计算量还要看入选数和每个专家的宽度。 |
| 7. {{< new-tab "SmolLM3 3B（官方文章）" "https://huggingface.co/blog/smollm3" >}} {{< model-figures 7 >}} | 每 4 层中的第 4 层省去旋转位置编码，其余层保留 RoPE。 | 去掉一层的位置旋转，仍会从前序层继承含有位置信息的表示。 |
| 8. {{< new-tab "Kimi K2" "https://arxiv.org/html/2507.20534v1#S2.SS3" >}} {{< model-figures 8 >}} | MLA 用 64 个头。MoE 从 384 个专家中选 8 个，另有 1 个共享专家。 | 与 DeepSeek-V3 相比，候选专家从 256 增至 384，但每次仍选 8 个。 |

### 9–16　层的分工与历史访问 {#models-2}

| 案例与一手出处 | 结构证据 | 怎样解读 |
|---|---|---|
| 9. {{< new-tab "gpt-oss-120b（模型卡）" "https://deploymentsafety.openai.com/gpt-oss/architecture" >}} {{< model-figures 9 >}} | 36 层交替使用 128 词元滑窗和全局注意力，每次从 128 个专家中选 4 个。 | 18 层需要完整历史。只用窗口宽度估算全模型缓存会低估成本。 |
| 10. {{< new-tab "Grok 2（配置）" "https://huggingface.co/xai-org/grok-2/blob/main/config.json" >}} {{< model-figures 10 >}} | 64 个查询头共用 8 组键值头，每次路由从 8 个专家中选 2 个。 | 综述写作 Grok 2.5。这里按 xAI 发布的 grok-2 配置核对，版本名有差异。 |
| 11. {{< new-tab "GLM-4.5" "https://arxiv.org/html/2508.06471v1#S2.SS1" >}} {{< model-figures 11 >}} | 主干包含 3 个稠密层和 89 个 MoE 层，另有 1 层多词元预测（MTP）。 | 数主干深度时单列预测层。完整版启用 QK-Norm，Air 版未启用。 |
| 12. {{< new-tab "Qwen3-Next-80B-A3B-Instruct（模型卡）" "https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct#model-overview" >}} {{< model-figures 12 >}} | 每组 3 层 Gated DeltaNet 后接 1 层门控注意力，共 12 组。 | 按 36 层递推状态和 12 层全局注意力缓存分别估算内存。 |
| 13. {{< new-tab "MiniMax-M2（配置）" "https://huggingface.co/MiniMaxAI/MiniMax-M2/blob/main/config.json" >}} {{< model-figures 13 >}} | 48 个查询头共用 8 组键值头。查询和键使用逐层归一化。 | 读配置时还要看归一化范围。按整层计算和逐头计算会得到不同的缩放因子。 |
| 14. {{< new-tab "Kimi Linear 48B-A3B Instruct（配置）" "https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct/blob/main/config.json" >}} {{< model-figures 14 >}} | 27 层中 20 层使用 Kimi Delta Attention（KDA），7 层使用 MLA。 | 约 3 比 1 是概括。精算缓存时应逐层计数，仍有 7 层需要历史记录。 |
| 15. {{< new-tab "Olmo 3 32B Base（配置）" "https://huggingface.co/allenai/Olmo-3-1125-32B/blob/main/config.json" >}} {{< model-figures 15 >}} | 每 3 层滑窗后接 1 层全局注意力，窗口为 4,096 个词元。 | 在 65,536 词元的序列末端，局部层直接读取的位置数仅为全局层的 1/16。 |
| 16. {{< new-tab "DeepSeek-V3.2" "https://arxiv.org/html/2512.02556v1#S2" >}} {{< model-figures 16 >}} | DSA 先由索引器为每个查询选出至多 2,048 个位置，再由主注意力读取。 | 索引器仍要对历史打分。固定入选数无法消除整段预填充中的二次项。 |

### 17–23　混合层与参数口径 {#models-3}

| 案例与一手出处 | 结构证据 | 怎样解读 |
|---|---|---|
| 17. {{< new-tab "Mistral Large 3 Instruct 2512（模型卡）" "https://huggingface.co/mistralai/Mistral-Large-3-675B-Instruct-2512-BF16" >}} {{< model-figures 17 >}} | 语言主干为 673B 的细粒度 MoE，另接 2.5B 视觉编码器。 | 文本主干约激活 39B 参数，整模标称激活 41B。比较前先统一统计范围。 |
| 18. {{< new-tab "Nemotron 3 Nano 30B-A3B Base" "https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Nano-Technical-Report.pdf#page=3" >}} {{< model-figures 18 >}} | 混合 Mamba-2 和自注意力。每步从 128 个专家中选 6 个，另有固定的共享分支。 | 图中画了 1 个共享分支，报告表 1 计为 2 个共享专家。{{< new-tab "官方配置" "https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16/blob/main/config.json" >}}给出两者的宽度关系，3,712 = 2 × 1,856。 |
| 19. {{< new-tab "MiMo-V2-Flash（配置）" "https://huggingface.co/XiaomiMiMo/MiMo-V2-Flash/blob/main/config.json" >}} {{< model-figures 19 >}} | 48 层中有 39 层采用 128 词元滑窗，9 层使用全局注意力。 | 原图 52 左侧标了 61 层和 1 个共享专家。发布配置为 48 层，每次从 256 个专家中选 8 个，无共享分支。 |
| 20. {{< new-tab "Trinity Large Preview（模型卡）" "https://huggingface.co/arcee-ai/Trinity-Large-Preview" >}} {{< model-figures 20 >}} | 每次路由从 256 个专家中选 4 个。全模约 398B，每个词元激活约 13B。 | 4/256 衡量专家入选比例。估算激活参数还要计入稠密层等部分。 |
| 21. {{< new-tab "GLM-5" "https://arxiv.org/pdf/2602.15763#page=5" >}} {{< model-figures 21 >}} | 在 MoE 主干中引入 DSA，按内容筛选历史位置。 | 注意力决定读哪些位置，路由器决定运行哪些专家。两种稀疏性可以共存。 |
| 22. {{< new-tab "Qwen3.5-397B-A17B（模型卡）" "https://huggingface.co/Qwen/Qwen3.5-397B-A17B" >}} {{< model-figures 22 >}} | 每组 3 层 Gated DeltaNet 加 1 层门控注意力，共 15 组，每层都接 MoE。 | 60 层中有 15 层保留全注意力，长序列仍需为这部分预留缓存。 |
| 23. {{< new-tab "Gemma 4 31B" "https://arxiv.org/pdf/2607.02770#page=2" >}} {{< model-figures 23 >}} | 稠密主干每 5 层局部注意力配 1 层全局注意力，全局层将键复用为值。 | 局部层缩短保留的历史，全局层减少每个位置要存的内容。两类层要分开计量。 |

## 合上表格做三道题 {#practice}

**1．** 给 32 层、每头 128 维、每元素 2 字节的全局 GQA 分配 8 GiB 缓存。每条序列有 16,384 个词元，KV 头数为 8。在本文假设下能同时容纳几条？

{{< details summary="核对容量计算" >}}
每条序列占 $2\times32\times16384\times8\times128\times2=2^{31}$ 字节，即 2 GiB。因此最多容纳 4 条。若 8 GiB 是整张卡的显存，还要先减去权重和其他开销。
{{< /details >}}

**2．** 提示词开头有一条关键证据，远在 1,024 个词元之外。滑窗层、DSA 层和递推层能怎样使用它？

{{< details summary="核对三种访问方式" >}}
宽度为 1,024 的滑窗层无法直接读取该位置，不过前层可能已传递信息。DSA 有机会把远处位置选入候选集。递推层只能利用仍留在状态中的信息。可把证据放在不同距离，设置相同的干扰词元，比较检索准确率。
{{< /details >}}

**3．** 两个模型每层都选 8 个专家，能据此判断它们每秒生成的词元数接近吗？

{{< details summary="核对实验设计" >}}
还缺少每个专家的中间维度、共享分支、MoE 层数和跨设备通信量。实验应固定推理引擎、硬件、精度、批量和长度分布，分别报告首词元延迟、后续每词元耗时与峰值显存，同时比较任务质量。
{{< /details >}}

## 按问题直达论文 {#papers}

以下 47 篇论文和技术报告包括原帖提及的研究与补充阅读。链接直接打开论文全文或技术报告。模型发布说明和权重配置见[上方各行](#models)。若阅读器忽略 PDF 页码，可按正文给出的表号或图号查找。

| 学习问题 | 论文与技术报告 · PDF |
|---|---|
| 自注意力怎样汇集历史？ | {{< new-tab "Transformer" "https://arxiv.org/pdf/1706.03762" >}} · {{< new-tab "RoFormer" "https://arxiv.org/pdf/2104.09864" >}} · {{< new-tab "FlashAttention" "https://arxiv.org/pdf/2205.14135" >}} |
| 哪些查询头可以共用键值？ | {{< new-tab "MQA" "https://arxiv.org/pdf/1911.02150" >}} · {{< new-tab "GQA" "https://arxiv.org/pdf/2305.13245" >}} · {{< new-tab "Llama 2" "https://arxiv.org/pdf/2307.09288" >}} |
| 压缩内容与筛选位置如何叠加？ | {{< new-tab "DeepSeek-V2" "https://arxiv.org/pdf/2405.04434" >}} · {{< new-tab "DeepSeek-V3" "https://arxiv.org/pdf/2412.19437" >}} · {{< new-tab "DeepSeek-V3.2" "https://arxiv.org/pdf/2512.02556" >}} · {{< new-tab "GLM-5" "https://arxiv.org/pdf/2602.15763" >}} |
| 归一化怎样影响残差与梯度？ | {{< new-tab "RMSNorm" "https://arxiv.org/pdf/1910.07467" >}} · {{< new-tab "Xiong et al. · LayerNorm" "https://arxiv.org/pdf/2002.04745" >}} · {{< new-tab "ViT-22B · QK-Norm" "https://arxiv.org/pdf/2302.05442" >}} · {{< new-tab "OLMo 2" "https://arxiv.org/pdf/2501.00656" >}} |
| 哪些改动影响长距离信息？ | {{< new-tab "Longformer" "https://arxiv.org/pdf/2004.05150" >}} · {{< new-tab "NoPE" "https://arxiv.org/pdf/2305.19466" >}} · {{< new-tab "YaRN" "https://arxiv.org/pdf/2309.00071" >}} · {{< new-tab "Olmo 3" "https://arxiv.org/pdf/2512.13961" >}} |
| 深度、窗口与嵌套子网如何比较？ | {{< new-tab "Gemma 2" "https://arxiv.org/pdf/2408.00118" >}} · {{< new-tab "Gemma 3" "https://arxiv.org/pdf/2503.19786" >}} · {{< new-tab "MatFormer" "https://arxiv.org/pdf/2310.07707" >}} · {{< new-tab "Gemma 4" "https://arxiv.org/pdf/2607.02770" >}} |
| 前馈层的门控与路由有何区别？ | {{< new-tab "SwiGLU" "https://arxiv.org/pdf/2002.05202" >}} · {{< new-tab "Switch Transformers" "https://arxiv.org/pdf/2101.03961" >}} · {{< new-tab "DeepSpeed-MoE" "https://arxiv.org/pdf/2201.05596" >}} · {{< new-tab "DeepSeekMoE" "https://arxiv.org/pdf/2401.06066" >}} |
| 为何保留或省去共享专家？ | {{< new-tab "Qwen3" "https://arxiv.org/pdf/2505.09388" >}} · {{< new-tab "Kimi K2" "https://arxiv.org/pdf/2507.20534" >}} · {{< new-tab "GLM-4.5" "https://arxiv.org/pdf/2508.06471" >}} · {{< new-tab "Trinity Large" "https://arxiv.org/pdf/2602.17004" >}} |
| 注意力汇会怎样改变权重？ | {{< new-tab "Role of Bias Terms" "https://arxiv.org/pdf/2302.08626" >}} · {{< new-tab "StreamingLLM" "https://arxiv.org/pdf/2309.17453" >}} · {{< new-tab "gpt-oss" "https://arxiv.org/pdf/2508.10925" >}} · {{< new-tab "Gated Attention" "https://arxiv.org/pdf/2505.06708" >}} |
| 怎样用状态表示序列？ | {{< new-tab "Transformers are RNNs" "https://arxiv.org/pdf/2006.16236" >}} · {{< new-tab "Mamba-2" "https://arxiv.org/pdf/2405.21060" >}} · {{< new-tab "Gated DeltaNet" "https://arxiv.org/pdf/2412.06464" >}} · {{< new-tab "Kimi Linear" "https://arxiv.org/pdf/2510.26692" >}} |
| 线性层与全局层如何组合？ | {{< new-tab "MiniMax-01" "https://arxiv.org/pdf/2501.08313" >}} · {{< new-tab "MiniMax-M1" "https://arxiv.org/pdf/2506.13585" >}} · {{< new-tab "Qwen3-Coder-Next" "https://arxiv.org/pdf/2603.00729" >}} · {{< new-tab "Nemotron 3 Nano" "https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Nano-Technical-Report.pdf" >}} |
| 如何生成并验证多词元草稿？ | {{< new-tab "Multi-token prediction" "https://arxiv.org/pdf/2404.19737" >}} · {{< new-tab "Nemotron 3 Super" "https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Super-Technical-Report.pdf" >}} |
| 优化器和推理训练改变了什么？ | {{< new-tab "Muon" "https://arxiv.org/pdf/2502.16982" >}} · {{< new-tab "Kimi k1.5" "https://arxiv.org/pdf/2501.12599" >}} · {{< new-tab "DeepSeek-R1" "https://arxiv.org/pdf/2501.12948" >}} |

**资料范围**　{{< new-tab "中文原帖" "https://mp.weixin.qq.com/s/4eoalpLKxZ2z2zl1V_SKBw" >}}署名石头，公众号「深度学习基础与进阶」。{{< new-tab "英文综述" "https://magazine.sebastianraschka.com/p/the-big-llm-architecture-comparison" >}}由 Sebastian Raschka 于 2025 年 7 月首发，本文对应其 2026 年 4 月 2 日加入 Gemma 4 的版本。后续公开的技术报告用于补充核对。正文开头的两幅原理图与缓存计算器为本文自制。案例插图保留原作者标注。需要查看完整网络图时，可查{{< new-tab "作者的架构图集" "https://sebastianraschka.com/llm-architecture-gallery/" >}}。
