# 代码观察人类

![红帽观察员和像素小城](output/profile/preview.png)

用代码模拟日常生活里的选择，再用像素动画讲给大家听。

## 成片与互动实验

| 作品 | 视频 | 配套内容 |
| --- | --- | --- |
| 为什么总觉得隔壁的队伍更快？ | [排队篇 V8](output/queue-v8/queue.mp4) | [旁白](queue-bestie.json) · [一万次模拟](queue-v7.py) |
| 如果所有人都走导航推荐的最快路线？ | [导航篇 V2](output/navigation-v2/navigation-v2.mp4) | [封面](output/navigation-v2/cover.png) · [定稿与分镜](output/navigation/导航篇-文案V2.md) · [配音](output/navigation-v2/navigation-voice.mp3) · [实验数据](output/navigation-v2/routes.csv) |

下载仓库后，打开 [首轮互动实验](index.html) 或 [导航分流模拟器](output/navigation/experiment.html) 即可离线试玩。[首轮图文与短片](output/文案.md)、各版视频、配音和头像背景均在 [output](output/) 内。

## 规范与选题

视频开发规范见 [AGENTS.md](AGENTS.md)。每期先提交文案和分镜，用户确认后再开始配音与视频制作。画面和声音参考 [STYLE.md](STYLE.md)。

- [小红书图文竞品观察](docs/xhs-research-2026-12-13.md)
- [五个创作方向](docs/小红书副业创意-五个方向.md)
- [选题库与前六期发布计划](代码观察人类-选题库与前六期发布计划.md)
- [两期发布文案](docs/发布文案.md)

## 重新渲染成片

已收录 Remotion 工程、时间轴、音频和画面素材。在安装了 Node.js 的环境中，从仓库根目录运行以下命令即可使用已有配音，输出到新文件。中文排版使用微软雅黑。

```sh
cd remotion-queue
npm install
npx remotion render src/index.tsx QueueBestieV8 ../output/queue-rebuild.mp4 --crf=16 --audio-bitrate=224k
npx remotion render src/navigation.tsx NavigationV2 ../output/navigation-rebuild.mp4 --crf=16 --audio-bitrate=224k
```

新配音默认使用 MiniMax Speech 2.8 HD「温暖闺蜜」。密钥仅由本机 Windows 凭据管理器提供。更换电脑后若需生成新旁白，可安装 pywin32-ctypes 并运行 `python minimax_voice.py --configure`。模型权重、已安装的依赖和本机凭据不随仓库分发。

## 首轮试做与本地配音存档

原片在 output 下，重配音版本和两条试听在 output/kokoro 下。进入 code-human 目录后运行 `python dub.py` 可以为这两支原片重新生成晓晓与云希版。脚本使用原视频流和字幕，去掉原来的音乐和慧慧旁白。音轨按原片的 20 fps 分段时长制作。若改了分镜或视频时长，先同步更新 dub.py 的 timeline，再重做音轨。

本机推理依赖在 work/voice-lab/lib，使用 sherpa-onnx 2.0.4 和 NumPy 2.5.5。量化模型来自 [Kokoro 中文多语言版](https://huggingface.co/csukuangfj/kokoro-int8-multi-lang-v1_0)，保存在 work/voice-lab/kokoro-multi-lang-v1_0，model.int8.onnx 本地名为 model.onnx。随模型保留 LICENSE，素材生成时无需网络。若临时目录清理过，请先把 FFMPEG 指向本机编码器。

双击 index.html 可离线试玩。移动整个目录时保留 icons 和脚本。output 里是发布素材，work 为渲染过程文件。

当前 Windows 电脑上使用 Node、Chrome、Playwright、微软慧慧语音、.NET Framework 和 FFmpeg。可运行 node check.cjs 检查仿真，node ui-check.cjs 检查交互，node render.cjs --cards 仅输出图文，node render.cjs 完整导出。重新渲染会覆盖同名成品。FFmpeg 在临时工具目录中，临时目录被清理后应通过 FFMPEG 环境变量指定可执行文件路径。PLAYWRIGHT_PATH 可指向本机 playwright 模块目录。图标使用 Lucide，许可附在 icons 下。

排队对比使用种子 33000 至 33999。平均等待只统计排队时间，不含服务时间。最长等待取每批最大值后再平均。网页默认使用其中一批 33007，单次不会等于 1000 批的平均值。财富视频使用种子 7，重复试验为 1 至 100。数值口播按首轮参数编写，修改模型后须重新核对 video.js 与文案。
