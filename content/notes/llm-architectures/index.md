---
title: "What changed in the Transformer? 23 case studies from DeepSeek to Gemma 4"
date: 2026-12-28
description: "Calculate the key–value cache for a decoding step, compare sliding windows, sparse retrieval and recurrent state, and test architectural claims against published ablations. Includes 23 case studies and an interactive calculator."
topics: [llm, ml-systems]
homeNote: true
draft: false
---

A conversation already spans 8,192 tokens. When the model generates one more token, **how much history must it store, which positions does it read, and which parameters does it use?** These questions concern the key–value cache, attention and the feedforward network, respectively. The distinction explains why sharing storage across attention heads, narrowing a local window and activating fewer experts each benefit inference in different ways.

**Abstract.** This study examines the text decoders of large language models (LLMs). The 23 case numbers follow {{< new-tab "the Chinese article credited to 石头 in 深度学习基础与进阶" "https://mp.weixin.qq.com/s/4eoalpLKxZ2z2zl1V_SKBw" >}} and {{< new-tab "Sebastian Raschka’s original review" "https://magazine.sebastianraschka.com/p/the-big-llm-architecture-comparison" >}}. Some sections cover an entire model family or several releases. Each case focuses on one example and checks its design against technical reports and public configurations. The comparison focuses on architecture and cost, leaving benchmark rankings aside.

{{< new-tab "Download the Chinese notes (10-page PDF)" "/notes/llm-architectures/llm-architectures-zh.pdf" >}}

On a first reading, start with [Figure 1](#block), [calculate the cache by hand](#cache) and [check three claims against the papers](#evidence). For review, jump to the [model comparison](#models), [self-test](#practice) or [paper index](#papers). Links marked ↗ open in a new tab so you can keep the source alongside these notes.

## What happens in one decoding step? {#block}

The {{< new-tab "original Transformer" "https://arxiv.org/pdf/1706.03762" >}} has an encoder and a decoder. Consider a single layer of a modern autoregressive decoder. Let $X$ denote the hidden states of the input sequence, $N$ normalization, $A$ causal self-attention and $F$ a position-wise feedforward network (FFN). A common pre-normalization block takes the form

$$
U=X+A(N(X)),\qquad Y=U+F(N(U)).
$$

Attention lets information flow between positions. For one head at position $t$, the query is $q_t$. For every position in the visible set $\mathcal S_t$, the head computes the dot product of the query and the corresponding key $k_j$. The resulting scores determine the normalized weights in a weighted sum of values $v_j$. The key dimension is $d_k$, and causality requires $j\le t$.

$$
a_t=\sum_{j\in\mathcal S_t}
\frac{\exp(q_t^\top k_j/\sqrt{d_k})}
{\sum_{i\in\mathcal S_t}\exp(q_t^\top k_i/\sqrt{d_k})}\,v_j .
$$

The FFN transforms features at each position independently. In a mixture of experts (MoE), a router selects a set of feedforward subnetworks for that position. Plot the two selections as matrices and look at what the columns represent.

![The left matrix shows which positions each query can see. The right matrix shows the feedforward experts assigned to each token.](selection.svg "Figure 1. The same six tokens pass through a causal window of width 3 on the left and a router that selects two of four experts on the right. Blue cells highlight both selections for the sixth token. The data are illustrative.")

The sixth token can read positions 4, 5 and 6. Experts B and D then process it. Widening the window to 6 makes more positions visible. Switching the router from top-2 to top-1 reduces feedforward computation. Either change can be made independently.

## How much history must the model store? {#cache}

### From shared key–value heads to bytes {#heads}

The model processes the prompt during *prefill*, then generates tokens one step at a time during *decoding*. In a causal model, future tokens leave earlier representations unchanged. Each layer can therefore cache the keys and values (KV) of previous tokens for the next query. Multi-head attention (MHA) gives each query head its own KV head. In {{< new-tab "grouped-query attention (GQA)" "https://arxiv.org/pdf/2305.13245" >}}, a group of query heads shares a KV head. In {{< new-tab "multi-query attention (MQA)" "https://arxiv.org/pdf/1911.02150" >}}, all query heads share a single KV head.

Consider $B$ equal-length sequences with no shared prefixes, each caching $T$ positions. Each of the $L$ layers has $H_{kv}$ KV heads. Both keys and values have dimension $d$ per head, and each element occupies $s$ bytes. If all layers retain the full history and store keys and values separately, the logical cache size is

$$
M_{\mathrm{KV}}=2BLTH_{kv}ds\quad\text{bytes}.
$$

Set $B=1$, $L=32$, $T=8192$, $d=128$ and $s=2$. Keep 32 query heads and let every four share a KV head, so $H_{kv}=8$. Each token occupies $2\times32\times8\times128\times2=131\,072$ bytes across all layers. Multiplying by 8,192 gives exactly **1 GiB** ($2^{30}$ bytes). Under the same conditions, MHA requires 4 GiB and MQA requires 128 MiB.

{{< kv-cache-lab >}}

**Try it.** Set the token count to 32,768, then reduce the number of GQA KV heads from 8 to 2. The cache returns to 1 GiB, but each query head still scores four times as many positions. Two decoding steps with equally large caches can take different amounts of time.

### Why does DeepSeek cache 576 numbers? {#mla}

{{< new-tab "DeepSeek-V2" "https://arxiv.org/pdf/2405.04434" >}} introduced multi-head latent attention (MLA). It compresses each position’s content keys and values into a single low-dimensional representation $c_t^{KV}$ and stores a separate key $k_t^R$ carrying rotary position information. With a compressed cache, adjacent operations can absorb some of the up-projections, eliminating the need to keep expanded keys and values for every head.

The {{< new-tab "DeepSeek-V3 architecture specification" "https://arxiv.org/pdf/2412.19437#page=22" >}} gives 512 content dimensions, 64 positional dimensions and 61 backbone layers. Each layer retains $512+64=576$ elements per token. For one sequence of 8,192 tokens at 2 bytes per element, the backbone cache occupies

$$
61\times8192\times576\times2=575\,668\,224\ \text{bytes}=549\ \text{MiB}.
$$

The 576 elements already include the joint KV representation and the positional key, so there is no extra factor of 2 for keys and values. This calculation covers only the compressed representation. Runtime expansion, extra prediction modules, block allocation and replicas for parallel execution may require additional memory. The previous example used 32 layers, so these two estimates alone cannot establish a speedup.

## Which parts of the past can a query read? {#history}

### Global attention, sliding windows and content-based selection {#selection}

For a causal sequence of length $T$, one global attention layer permits $T(T+1)/2$ query–key pairs per head during prefill. In a single decoding step with a populated cache, each query head processes only the current row of visible positions. Specify the phase before comparing computational complexity.

| Mechanism | How decoding accesses history | Cost to watch |
|---|---|---|
| Global causal attention | Reads all keys and values through the current position | {{< new-tab "FlashAttention" "https://arxiv.org/pdf/2205.14135" >}} uses tiling to reduce memory traffic while computing exact attention |
| Sliding window attention (SWA) | Each local layer reads the latest $W$ positions, including the current one | The local cache stops growing only if the implementation evicts old entries as the window moves |
| DeepSeek Sparse Attention (DSA) | Scores past positions, then passes up to $k$ positions to the main attention operation | Selection depends on the query, so future queries may still need older positions |
| Recurrent state | Updates a fixed-shape state with each new input and reads from that state | The state itself occupies memory, and global layers in hybrid models also need their own KV caches |

Consider a group of layers in {{< new-tab "Gemma 3" "https://arxiv.org/pdf/2503.19786" >}}. With 32,768 visible positions, each of five local layers uses a window of 1,024, and one global layer reads the full history. Counting one query head per layer gives $5\times1024+32768=37\,888$ positions, just **19.3%** of the count for six global layers. This ratio measures positions accessed. Head dimensions, cache layout and hardware also affect elapsed time.

{{< new-tab "Section 2 of DeepSeek-V3.2" "https://arxiv.org/pdf/2512.02556#page=5" >}} adds DSA to MLA. Section 14 of the original article discusses DSA alongside linear attention. Their costs need separate treatment. For fixed $k$, prefill work in the main attention operation drops to $O(Tk)$, while the lightweight indexer retains an $O(T^2)$ term. Selecting 2,048 positions for one query leaves open the possibility that later queries will need the rest.

### Three designs with a 3-to-1 ratio store different histories {#hybrid}

{{< new-tab "An early formulation of linear attention" "https://arxiv.org/pdf/2006.16236" >}} illustrates recurrent state. Given a positive kernel feature map $\phi$, initialize $S_0=0,z_0=0$. Accumulate the outer product of each new key feature and value in a matrix, sum the key features in a vector, then use the query to read from both.

$$
S_t=S_{t-1}+\phi(k_t)v_t^\top,\qquad
z_t=z_{t-1}+\phi(k_t).
$$

$$
a_t=\frac{S_t^\top \phi(q_t)}{\phi(q_t)^\top z_t}.
$$

For fixed feature dimensions, $S_t$ and $z_t$ keep the same shape as the sequence grows. Aggregating the history sacrifices direct access to the original value at an arbitrary position. This example illustrates recurrence. Modern models can also selectively forget or rewrite state. {{< new-tab "Gated DeltaNet" "https://arxiv.org/pdf/2412.06464" >}} combines a forget gate with a corrective update, and {{< new-tab "Kimi Delta Attention (KDA)" "https://arxiv.org/pdf/2510.26692" >}} controls forgetting separately for each channel.

![Olmo 3 follows three sliding window layers with global attention. Qwen3-Next follows three recurrent layers with global attention. Kimi Linear follows three recurrent layers with MLA.](layers.svg "Figure 2. Three typical four-layer patterns. Each block represents a layer. Blue blocks mark layers with direct access to the full history. The Kimi Linear pattern is illustrative. Its 27-layer configuration uses 20 KDA layers and 7 MLA layers.")

The sliding window layers in {{< new-tab "Olmo 3" "https://arxiv.org/pdf/2512.13961" >}} keep separate entries for recent positions. The Gated DeltaNet layers in {{< new-tab "Qwen3-Next" "https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct" >}} maintain recurrent state. Kimi Linear uses MLA for its global layers. For each model, calculate storage by layer type. The layer ratio alone cannot determine the total cache size.

## How many parameters does one token use? {#experts}

### Routed and shared experts {#routing}

Let $u$ be the vector for one token entering the feedforward sublayer. From $E$ candidate experts, the router selects a set $\mathcal R(u)$ of size $k$. With shared experts, the output can be written as

$$
F(u)=\sum_{j\in\mathcal C}C_j(u)
+\sum_{i\in\mathcal R(u)}g_i(u)E_i(u).
$$

Here $\mathcal C$ denotes the shared branches that process every token, and $g_i$ is a routing weight. The router selects **functions that transform features**, whereas DSA selects positions in the history. {{< new-tab "DeepSeekMoE" "https://arxiv.org/pdf/2401.06066" >}} studies fine-grained experts alongside shared experts, giving common transformations a fixed computational path.

| Model | Routed experts selected per MoE layer | Additional shared experts per token |
|---|---:|---:|
| {{< new-tab "DeepSeek-V3" "https://arxiv.org/pdf/2412.19437#page=22" >}} | 8 of 256 | 1 |
| {{< new-tab "Kimi K2" "https://arxiv.org/pdf/2507.20534#page=6" >}} | 8 of 384 | 1 |
| {{< new-tab "Qwen3-235B-A22B" "https://arxiv.org/pdf/2505.09388" >}} | 8 of 128 | 0 |

DeepSeek-V3 selects $8/256=3.125\%$ of the candidate experts. Across the whole model, the fraction of parameters active per token is about $37/671=5.51\%$. These fractions have different denominators. The second calculation also accounts for shared experts, dense FFNs in the first three layers, attention and other components. Different tokens in a batch may select different experts, so budgeting for only 37B parameters would severely underestimate storage for all the weights. Here B stands for billion.

{{< new-tab "Google’s Gemma 3n overview" "https://developers.googleblog.com/en/introducing-gemma-3n/" >}} illustrates a third quantity. Per-layer embeddings (PLE) let a system look up the entries it needs for a token and keep fewer weights resident. {{< new-tab "MatFormer" "https://arxiv.org/pdf/2310.07707" >}} trains smaller, independently usable subnetworks inside a larger one. When reading a model card, ask whether a number refers to total weights, parameters active for one token, or weights kept in memory under a particular deployment.

### Which step does multi-token prediction change? {#mtp}

{{< new-tab "Multi-token prediction (MTP)" "https://arxiv.org/pdf/2404.19737" >}} provides training signals at several future offsets from the same position. At inference time, the model can still generate one token per step. Speculative decoding becomes possible when an extra module drafts several candidates and the main model verifies them. The {{< new-tab "Nemotron 3 Super technical report" "https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Super-Technical-Report.pdf#page=6" >}} describes an example with shared weights. To estimate speedup, measure the acceptance rate, drafting cost and verification time. The number of tokens predicted alone cannot tell you how much faster decoding will be.

## Details to look for in an architecture diagram {#details}

### Which side of the residual addition gets normalized? {#norm}

{{< new-tab "Root mean square normalization (RMSNorm)" "https://arxiv.org/pdf/1910.07467" >}} rescales features by their root mean square without subtracting the mean. The choice of normalization function and its placement are independent. LN stands for layer normalization. Consider a single residual branch, where $f$ denotes an attention or feedforward sublayer and $N$ denotes the model’s normalization function.

| Placement | One residual branch | What gets normalized |
|---|---|---|
| Post-LN in the original Transformer | $N(x+f(x))$ | The sum of the two paths |
| Standard Pre-LN | $x+f(N(x))$ | The sublayer input |
| {{< new-tab "OLMo 2" "https://arxiv.org/pdf/2501.00656#page=16" >}} variant | $x+N(f(x))$ | The branch output before addition |
| {{< new-tab "Gemma 3" "https://arxiv.org/pdf/2503.19786#page=2" >}} with normalization at both ends | $x+N_2(f(N_1(x)))$ | Both the input and output of the branch |

Query and key normalization (QK-Norm) operates inside attention and changes the scale of the scores. Check which dimensions the implementation normalizes over. It may normalize each head separately or all heads together after concatenation. The feedforward sublayer can also have its own gate. {{< new-tab "SwiGLU" "https://arxiv.org/pdf/2002.05202" >}} applies an activation to one projection and multiplies the result elementwise by a second projection. Dense models can use this gate too.

### Position, bias and attention sinks {#position}

{{< new-tab "Rotary position embeddings (RoPE)" "https://arxiv.org/pdf/2104.09864" >}} rotate queries and keys according to their positions. If $R_t$ denotes the position-dependent rotation for a fixed set of frequencies, then $(R_tq)^\top(R_jk)=q^\top R_{j-t}k$. This is how relative position enters the score. Partial RoPE rotates only some channels. {{< new-tab "MiniMax-01" "https://arxiv.org/pdf/2501.08313#page=13" >}} tested rotating half the dimensions. Section 13.3 of the original article attributes this finding to the similarly named {{< new-tab "MiniMax-M1" "https://arxiv.org/pdf/2506.13585" >}}.

A layer with {{< new-tab "no explicit positional embeddings (NoPE)" "https://arxiv.org/pdf/2305.19466" >}} omits this positional signal. The causal mask still imposes a direction, and earlier layers may already encode position. The global layers in Gemma 4 31B use proportional rotary position embeddings (p-RoPE) and reuse keys as values. The {{< new-tab "26B-A4B variant" "https://arxiv.org/pdf/2607.02770#page=2" >}} also replaces the dense feedforward sublayers with MoE. Estimate cache and weight storage separately for each variant.

Section 9 of the original article discusses two easily confused forms of bias. When softmax covers only actual tokens, adding the same vector $b$ to every final key shifts all dot products for a given query by the same $q^\top b$, leaving softmax weights unchanged. If a position-dependent rotation follows the bias addition, check whether the shift is still constant. Compare the {{< new-tab "analysis of bias in dot-product attention" "https://arxiv.org/pdf/2302.08626" >}} with the {{< new-tab "learned attention sinks in gpt-oss" "https://arxiv.org/pdf/2508.10925#page=5" >}}. The latter add an exponential term to each head’s softmax denominator, allowing the weights on actual tokens to sum to less than one. {{< new-tab "StreamingLLM" "https://arxiv.org/pdf/2309.17453" >}} retains actual tokens from the beginning of the sequence as attention sinks.

## Testing three claims against the papers {#evidence}

**1. Should we add depth or width?** Section 9.1 of the original article reverses the two results. In {{< new-tab "Gemma 2, Table 9" "https://arxiv.org/pdf/2408.00118#page=5" >}}, both models have 9B parameters. The wider model averages **50.8** across four benchmarks and the deeper one scores **52.0**, a difference of 1.2 points. This experiment measures task performance under a specific training setup. To compare generation speed, benchmark both models on the same hardware with matched batch size, precision and input and output lengths.

**2. Does MLA improve every task?** {{< new-tab "Tables 8 and 9 in Appendix D of DeepSeek-V2" "https://arxiv.org/pdf/2405.04434#page=32" >}} report two experiments. Table 8 compares MQA, GQA and MHA in dense models of about 7B parameters. Table 9 compares MHA and MLA in MoE models. Ranking all four mechanisms across the two tables would confound attention design with model type and scale.

| Small MoE models in Table 9 | MHA | MLA | Observation |
|---|---:|---:|---|
| Cached elements per token | 110.6K | 15.6K | MLA uses about 14.1% as many elements as MHA |
| Five-shot MMLU accuracy | 48.7% | 50.0% | Up 1.3 percentage points |
| Five-shot C-Eval accuracy | 51.6% | 50.9% | Down 0.7 percentage points |

**3. Did moving the normalization layers stabilize training?** In {{< new-tab "OLMo 2, Figure 7" "https://arxiv.org/pdf/2501.00656#page=16" >}}, the gradient spike metric falls from 0.108 to 0.069. The researchers changed the normalization placement and added QK-Norm together. To separate their contributions, keep the training data and budget fixed and run four experiments. Test each placement with and without QK-Norm, then repeat across random seeds to estimate variability.

## The 23 cases in the original order {#models}

Each model name links to a paper, an official configuration or a release announcement. The first row uses V3 as its example. The {{< new-tab "full DeepSeek-R1 model" "https://arxiv.org/pdf/2501.12948" >}} uses the V3-Base backbone, while the distilled versions use other backbones. Section 22 covers {{< new-tab "several releases from Kimi K2.5 to Tiny Aya" "https://magazine.sebastianraschka.com/p/a-dream-of-spring-for-open-weight" >}}. The table uses Qwen3.5 for comparison with Qwen3-Next in row 12.

**Reading the diagrams.** Select a model name for its paper or configuration. Select a thumbnail to enlarge it. Trace the residual path to attention, then compare the expert branches in the feed-forward block. Figure numbers follow {{< new-tab "Raschka’s survey" "https://magazine.sebastianraschka.com/p/the-big-llm-architecture-comparison" >}}. Case 22 draws on his {{< new-tab "companion article" "https://magazine.sebastianraschka.com/p/a-dream-of-spring-for-open-weight" >}}. For exact counts, use the linked source for the specific variant in each row.

{{< model-figures 0 >}}

### 1–8 · Caching, normalization and expert routing {#models-1}

| Case and primary source | Architectural evidence | How to read it |
|---|---|---|
| 1. {{< new-tab "DeepSeek-V3" "https://arxiv.org/html/2412.19437v1" >}} {{< model-figures 1 >}} | Per token and layer, MLA caches a 512-dimensional latent vector and a 64-dimensional positional key. The first three feed-forward layers are dense. | Count the positional key in the compressed cache. Expert routing starts at layer four. |
| 2. {{< new-tab "OLMo 2" "https://arxiv.org/html/2501.00656v2#S3.SS3.SSS2" >}} {{< model-figures 2 >}} | Both attention and feed-forward sublayers normalize their outputs before residual addition. | Trace the skip path to the addition node. Here normalization leaves that path untouched. |
| 3. {{< new-tab "Gemma 3 27B" "https://arxiv.org/html/2503.19786v1" >}} {{< model-figures 3 >}} | The model uses five local layers per global layer and a 1,024-token local window. | The 128K context covers the sequence. The 1,024-token window limits direct access within one local layer. |
| 4. {{< new-tab "Mistral Small 3.1 24B Instruct 2503 · config" "https://huggingface.co/mistralai/Mistral-Small-3.1-24B-Instruct-2503/blob/6c34d32c8670b1057e9a942309613ecded7f3cdf/config.json" >}} {{< model-figures 4 >}} | The 40-layer text backbone uses 32 query heads and 8 KV heads with no sliding window. | Four query heads share each KV pair. This shrinks storage per position while the history keeps growing. |
| 5. {{< new-tab "Llama 4 Maverick · official post" "https://ai.meta.com/blog/llama-4-multimodal-intelligence/" >}} {{< model-figures 5 >}} | Dense and MoE layers alternate. Each MoE layer selects 1 of 128 experts and runs one shared expert. | Charge routing to MoE layers only. Include the cost of dense layers and shared experts. |
| 6. {{< new-tab "Qwen3-235B-A22B" "https://arxiv.org/html/2505.09388v1#S2" >}} {{< model-figures 6 >}} | Each token selects 8 of 128 experts. There are no shared experts. | Maverick also has 128 candidates. Compute per step depends on how many run and how wide they are. |
| 7. {{< new-tab "SmolLM3 3B · official post" "https://huggingface.co/blog/smollm3" >}} {{< model-figures 7 >}} | Every fourth layer omits rotary position embeddings. The others retain RoPE. | Even a layer without rotations receives hidden states that can carry positional information. |
| 8. {{< new-tab "Kimi K2" "https://arxiv.org/html/2507.20534v1#S2.SS3" >}} {{< model-figures 8 >}} | MLA uses 64 heads. Each MoE layer selects 8 of 384 experts and runs one shared expert. | The pool grows from 256 in DeepSeek-V3 to 384, while the router still selects eight per token. |

### 9–16 · Layer roles and access to history {#models-2}

| Case and primary source | Architectural evidence | How to read it |
|---|---|---|
| 9. {{< new-tab "gpt-oss-120b · model card" "https://deploymentsafety.openai.com/gpt-oss/architecture" >}} {{< model-figures 9 >}} | The 36 layers alternate 128-token windows with global attention. Routing selects 4 of 128 experts. | Eighteen layers require the full history. Using the window size throughout would underestimate cache needs. |
| 10. {{< new-tab "Grok 2 · config" "https://huggingface.co/xai-org/grok-2/blob/main/config.json" >}} {{< model-figures 10 >}} | The model uses 64 query heads and 8 KV heads. Routing selects 2 of 8 experts. | The survey labels this entry Grok 2.5. These counts refer specifically to xAI’s grok-2 release. |
| 11. {{< new-tab "GLM-4.5" "https://arxiv.org/html/2508.06471v1#S2.SS1" >}} {{< model-figures 11 >}} | The backbone has 3 dense and 89 MoE layers, plus a separate multi-token prediction (MTP) layer. | Count the prediction layer separately. The full model uses QK-Norm, while the Air version omits it. |
| 12. {{< new-tab "Qwen3-Next-80B-A3B-Instruct · model card" "https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct#model-overview" >}} {{< model-figures 12 >}} | Each of 12 groups puts three Gated DeltaNet layers before one gated attention layer. | Budget recurrent state for 36 layers and attention caches for 12. |
| 13. {{< new-tab "MiniMax-M2 · config" "https://huggingface.co/MiniMaxAI/MiniMax-M2/blob/main/config.json" >}} {{< model-figures 13 >}} | The model uses 48 query heads and 8 KV heads, with layer-wide query and key normalization. | Check the normalization axis. Layer-wide and head-wise normalization generally yield different scale factors. |
| 14. {{< new-tab "Kimi Linear 48B-A3B Instruct · config" "https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct/blob/main/config.json" >}} {{< model-figures 14 >}} | Of 27 layers, 20 use Kimi Delta Attention (KDA) and 7 use MLA. | Three to one is approximate. Count the seven MLA layers explicitly when sizing the history cache. |
| 15. {{< new-tab "Olmo 3 32B Base · config" "https://huggingface.co/allenai/Olmo-3-1125-32B/blob/main/config.json" >}} {{< model-figures 15 >}} | Three sliding-window layers precede each global layer. The window spans 4,096 tokens. | At the end of a 65,536-token sequence, a local layer reads 1/16 as many positions as a global layer. |
| 16. {{< new-tab "DeepSeek-V3.2" "https://arxiv.org/html/2512.02556v1#S2" >}} {{< model-figures 16 >}} | The DSA indexer selects up to 2,048 positions per query for the main attention operation. | The indexer still scores past positions. A fixed shortlist leaves a quadratic term in prompt prefill. |

### 17–23 · Hybrid layers and parameter counts {#models-3}

| Case and primary source | Architectural evidence | How to read it |
|---|---|---|
| 17. {{< new-tab "Mistral Large 3 Instruct 2512 · model card" "https://huggingface.co/mistralai/Mistral-Large-3-675B-Instruct-2512-BF16" >}} {{< model-figures 17 >}} | A 673B fine-grained MoE language backbone pairs with a 2.5B vision encoder. | The text backbone uses 39B active parameters and the full model lists 41B. Match counting conventions first. |
| 18. {{< new-tab "Nemotron 3 Nano 30B-A3B Base" "https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Nano-Technical-Report.pdf#page=3" >}} {{< model-figures 18 >}} | Mamba-2 mixes with self-attention. Each MoE layer selects 6 of 128 experts and runs a shared branch. | The figure shows one shared branch. Table 1 counts two shared experts. The {{< new-tab "configuration" "https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16/blob/main/config.json" >}} gives the equivalent widths, 3,712 = 2 × 1,856. |
| 19. {{< new-tab "MiMo-V2-Flash · config" "https://huggingface.co/XiaomiMiMo/MiMo-V2-Flash/blob/main/config.json" >}} {{< model-figures 19 >}} | Of 48 layers, 39 use a window of 128 tokens and 9 use global attention. | The left side of Fig. 52 shows 61 layers and one shared expert. The released configuration has 48 layers and selects 8 of 256 experts with no shared branch. |
| 20. {{< new-tab "Trinity Large Preview · model card" "https://huggingface.co/arcee-ai/Trinity-Large-Preview" >}} {{< model-figures 20 >}} | Routing selects 4 of 256 experts. About 13B of 398B parameters activate per token. | The ratio 4/256 measures expert selection. Active parameter counts also include dense layers. |
| 21. {{< new-tab "GLM-5" "https://arxiv.org/pdf/2602.15763#page=5" >}} {{< model-figures 21 >}} | An MoE backbone uses DSA to select past positions by content. | Attention selects positions to read. The router selects experts to run. Both forms of sparsity can coexist. |
| 22. {{< new-tab "Qwen3.5-397B-A17B · model card" "https://huggingface.co/Qwen/Qwen3.5-397B-A17B" >}} {{< model-figures 22 >}} | Each of 15 groups has three Gated DeltaNet layers and one gated attention layer. All use MoE. | Allow cache space for the 15 full-attention layers among the 60 text layers. |
| 23. {{< new-tab "Gemma 4 31B" "https://arxiv.org/pdf/2607.02770#page=2" >}} {{< model-figures 23 >}} | The dense backbone uses five local layers per global layer. Global layers reuse keys as values. | Local windows shorten retained history. Global layers store less per position. Account for them separately. |

## Three questions to try from memory {#practice}

**1.** You have 8 GiB of cache for 32 global GQA layers with 8 KV heads, 128 dimensions per head and 2 bytes per element. Each sequence contains 16,384 tokens. Under the assumptions in this note, how many sequences fit at once?

{{< details summary="Check the capacity calculation" >}}
Each sequence takes $2\times32\times16384\times8\times128\times2=2^{31}$ bytes, or 2 GiB. The cache fits four sequences. If 8 GiB is the GPU’s total memory, first subtract the space required for weights and other overhead.
{{< /details >}}

**2.** A critical clue at the beginning of the prompt lies well over 1,024 tokens back. How could a sliding window layer, a DSA layer and a recurrent layer use it?

{{< details summary="Compare the three ways to access the clue" >}}
A layer with a 1,024-token window cannot read that position directly, though earlier layers may have passed the information along. DSA can select the distant position. A recurrent layer can use only what remains in its state. To test retrieval accuracy, vary the distance to the clue while keeping the distractor tokens the same.
{{< /details >}}

**3.** Two models each select eight experts per layer. Is that enough to predict similar throughput in tokens per second?

{{< details summary="Check the experimental design" >}}
You also need the intermediate width of each expert, the shared branches, the number of MoE layers and the volume of communication between devices. Hold the inference engine, hardware, precision, batch size and length distribution constant. Report time to first token, time per subsequent token and peak GPU memory separately, and compare task performance as well.
{{< /details >}}

## Papers by research question {#papers}

The 47 papers and reports below include studies discussed in the original article and further reading. Links open the full papers or technical reports. For release announcements and model configurations, see the [model table](#models). If your PDF viewer ignores page numbers in links, look up the table or figure number given in the text.

| Research question | Papers and reports · PDF |
|---|---|
| How does attention combine positions? | {{< new-tab "Transformer" "https://arxiv.org/pdf/1706.03762" >}} · {{< new-tab "RoFormer" "https://arxiv.org/pdf/2104.09864" >}} · {{< new-tab "FlashAttention" "https://arxiv.org/pdf/2205.14135" >}} |
| Which queries can share keys and values? | {{< new-tab "MQA" "https://arxiv.org/pdf/1911.02150" >}} · {{< new-tab "GQA" "https://arxiv.org/pdf/2305.13245" >}} · {{< new-tab "Llama 2" "https://arxiv.org/pdf/2307.09288" >}} |
| How do compression and selection interact? | {{< new-tab "DeepSeek-V2" "https://arxiv.org/pdf/2405.04434" >}} · {{< new-tab "DeepSeek-V3" "https://arxiv.org/pdf/2412.19437" >}} · {{< new-tab "DeepSeek-V3.2" "https://arxiv.org/pdf/2512.02556" >}} · {{< new-tab "GLM-5" "https://arxiv.org/pdf/2602.15763" >}} |
| Where does normalization affect gradients? | {{< new-tab "RMSNorm" "https://arxiv.org/pdf/1910.07467" >}} · {{< new-tab "Xiong et al. · LayerNorm" "https://arxiv.org/pdf/2002.04745" >}} · {{< new-tab "ViT-22B · QK-Norm" "https://arxiv.org/pdf/2302.05442" >}} · {{< new-tab "OLMo 2" "https://arxiv.org/pdf/2501.00656" >}} |
| What changes access to distant tokens? | {{< new-tab "Longformer" "https://arxiv.org/pdf/2004.05150" >}} · {{< new-tab "NoPE" "https://arxiv.org/pdf/2305.19466" >}} · {{< new-tab "YaRN" "https://arxiv.org/pdf/2309.00071" >}} · {{< new-tab "Olmo 3" "https://arxiv.org/pdf/2512.13961" >}} |
| How do depth, windows and nested models differ? | {{< new-tab "Gemma 2" "https://arxiv.org/pdf/2408.00118" >}} · {{< new-tab "Gemma 3" "https://arxiv.org/pdf/2503.19786" >}} · {{< new-tab "MatFormer" "https://arxiv.org/pdf/2310.07707" >}} · {{< new-tab "Gemma 4" "https://arxiv.org/pdf/2607.02770" >}} |
| How do gating and routing differ? | {{< new-tab "SwiGLU" "https://arxiv.org/pdf/2002.05202" >}} · {{< new-tab "Switch Transformers" "https://arxiv.org/pdf/2101.03961" >}} · {{< new-tab "DeepSpeed-MoE" "https://arxiv.org/pdf/2201.05596" >}} · {{< new-tab "DeepSeekMoE" "https://arxiv.org/pdf/2401.06066" >}} |
| Which networks use shared experts? | {{< new-tab "Qwen3" "https://arxiv.org/pdf/2505.09388" >}} · {{< new-tab "Kimi K2" "https://arxiv.org/pdf/2507.20534" >}} · {{< new-tab "GLM-4.5" "https://arxiv.org/pdf/2508.06471" >}} · {{< new-tab "Trinity Large" "https://arxiv.org/pdf/2602.17004" >}} |
| How do attention sinks change weights? | {{< new-tab "Role of Bias Terms" "https://arxiv.org/pdf/2302.08626" >}} · {{< new-tab "StreamingLLM" "https://arxiv.org/pdf/2309.17453" >}} · {{< new-tab "gpt-oss" "https://arxiv.org/pdf/2508.10925" >}} · {{< new-tab "Gated Attention" "https://arxiv.org/pdf/2505.06708" >}} |
| How can a state represent a sequence? | {{< new-tab "Transformers are RNNs" "https://arxiv.org/pdf/2006.16236" >}} · {{< new-tab "Mamba-2" "https://arxiv.org/pdf/2405.21060" >}} · {{< new-tab "Gated DeltaNet" "https://arxiv.org/pdf/2412.06464" >}} · {{< new-tab "Kimi Linear" "https://arxiv.org/pdf/2510.26692" >}} |
| How do linear and global layers mix? | {{< new-tab "MiniMax-01" "https://arxiv.org/pdf/2501.08313" >}} · {{< new-tab "MiniMax-M1" "https://arxiv.org/pdf/2506.13585" >}} · {{< new-tab "Qwen3-Coder-Next" "https://arxiv.org/pdf/2603.00729" >}} · {{< new-tab "Nemotron 3 Nano" "https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Nano-Technical-Report.pdf" >}} |
| How are multiple tokens drafted and verified? | {{< new-tab "Multi-token prediction" "https://arxiv.org/pdf/2404.19737" >}} · {{< new-tab "Nemotron 3 Super" "https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Super-Technical-Report.pdf" >}} |
| What do optimization and reasoning training change? | {{< new-tab "Muon" "https://arxiv.org/pdf/2502.16982" >}} · {{< new-tab "Kimi k1.5" "https://arxiv.org/pdf/2501.12599" >}} · {{< new-tab "DeepSeek-R1" "https://arxiv.org/pdf/2501.12948" >}} |

**Sources and scope.** The {{< new-tab "Chinese article" "https://mp.weixin.qq.com/s/4eoalpLKxZ2z2zl1V_SKBw" >}} credits 石头 on the WeChat account 深度学习基础与进阶. Sebastian Raschka first published the {{< new-tab "English survey" "https://magazine.sebastianraschka.com/p/the-big-llm-architecture-comparison" >}} in July 2025. This note follows the April 2, 2026 update that added Gemma 4 and draws on later technical reports to check details. The first two conceptual diagrams and cache calculator were created for this note. The case illustrations retain their original annotations. For full network diagrams, see {{< new-tab "Raschka’s architecture gallery" "https://sebastianraschka.com/llm-architecture-gallery/" >}}.
