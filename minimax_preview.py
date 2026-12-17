"""One local MiniMax Speech 2.8 HD audition. No account material in the media folder."""
from pathlib import Path
import argparse
import getpass
import json
import os
import sys
import urllib.request
import urllib.error
import urllib.parse
import math
import re

DEST = Path(__file__).resolve().parent / "output" / "minimax"
API = "https://api.minimax.cn/v1/t2a_v2"
TEXT = "我在超市排队，又选错了？三条队一样长，我就站中间。哎，怎么又是隔壁快！可往右一瞧，人家还等着呢。(chuckle)我明明排第二，怎么就觉得自己亏了？"
PAYLOAD = {
    "model": "speech-2.8-hd", "text": TEXT, "stream": False,
    "output_format": "hex", "language_boost": "Chinese",
    "voice_setting": {"voice_id": "Chinese (Mandarin)_Warm_Girl", "speed": 1.0, "vol": 1.0, "pitch": 0},
    "audio_setting": {"format": "mp3", "sample_rate": 32000, "bitrate": 128000, "channel": 1},
    "subtitle_enable": True, "subtitle_type": "word",
}


def captions(data):
    if isinstance(data, dict):
        data = data.get("subtitles", data.get("subtitle", data.get("data", [data])))
    if not isinstance(data, list):
        raise ValueError("无法识别字幕结构")
    result = []
    for seg in data:
        words = seg.get("timestamped_words") or []
        if not words and seg.get("text", "").strip():
            raise ValueError("仅收到句级时间戳，已保留原始字幕。")
        for w in words:
            token = w["word"]
            if token.strip() in {"(chuckle)", "(sighs)", "(laughs)"}:
                continue
            start, end = float(w["time_begin"]), float(w["time_end"])
            if not (math.isfinite(start) and math.isfinite(end) and 0 <= start <= end):
                raise ValueError("时间戳无效")
            result.append(dict(text=token, startMs=round(start), endMs=round(end),
                               timestampMs=round((start+end)/2), confidence=None))
    if not result:
        raise ValueError("未收到可用词级时间戳")
    return result


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def generate(key):
    req = urllib.request.Request(API, data=json.dumps(PAYLOAD, ensure_ascii=False).encode(),
          headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"})
    with urllib.request.build_opener(NoRedirect).open(req, timeout=100) as response:
        body = json.load(response)
    code = body.get("base_resp", {}).get("status_code")
    if type(code) is int and code != 0:
        raise PlatformError(code)
    if code != 0:
        raise ValueError(f"MiniMax 返回状态码 {code}。请在开放平台核对密钥、账户余额与模型权限。")
    data = body["data"]
    audio = bytes.fromhex(data["audio"])
    if len(audio) < 1024 or not (audio.startswith(b"ID3") or
            (audio[0] == 255 and audio[1] & 224 == 224)):
        raise ValueError("平台未返回完整 MP3。")
    DEST.mkdir(exist_ok=True, parents=True)
    clip = DEST / "queue-preview.mp3"
    clip.write_bytes(audio)
    print("音频已保存", clip)
    try:
        subs = data.get("subtitles") or data.get("subtitle")
        if not subs:
            link = data["subtitle_file"]
            if urllib.parse.urlparse(link).scheme != "https":
                raise ValueError("字幕地址不可用")
            with urllib.request.urlopen(link, timeout=25) as r:
                subs = json.loads(r.read(2000000).decode("utf-8-sig"))
        (DEST/"timestamps.json").write_text(json.dumps(subs,ensure_ascii=False,indent=2),encoding="utf8")
        words = captions(subs)
        (DEST/"captions.json").write_text(json.dumps(words,ensure_ascii=False,indent=2),encoding="utf8")
        print("Remotion 词级字幕已保存，词数", len(words))
    except (OSError, ValueError, KeyError, TypeError, AttributeError):
        print("音频已保存，但未能导出词级字幕。请保留音频，无需重新付费生成。")
    return clip


class PlatformError(Exception):
    pass


def preview_dialog(full=False,subject="排队"):
    import tkinter as tk
    from tkinter import ttk
    import threading
    from queue import Queue, Empty

    DEST.mkdir(exist_ok=True, parents=True)
    clip = DEST / "queue-preview.mp3"
    status = DEST / "preview-status.json"
    window = tk.Tk()
    window.title(f"MiniMax 温暖闺蜜 · {subject}全片" if full else "MiniMax 试听 · 排队")
    window.resizable(False, False)
    panel = ttk.Frame(window, padding=24)
    panel.pack()
    ttk.Label(panel, text=f"《{subject}》   Speech 2.8 HD"+("   温暖闺蜜" if full else ""), font=("Microsoft YaHei", 14, "bold")).pack(anchor="w")
    ttk.Label(panel, text=TEXT, wraplength=440, justify="left").pack(anchor="w", pady=(10,16))
    ttk.Label(panel, text="MiniMax 中国站 API Key（仅本次使用）").pack(anchor="w")
    entry = ttk.Entry(panel, show="●", width=55, exportselection=False)
    entry.pack(fill="x", pady=6)
    msg = tk.StringVar()
    ttk.Label(panel, textvariable=msg, wraplength=445, justify="left").pack(anchor="w",pady=8)
    events = Queue()
    busy = False

    def update(stage, message, code=None):
        msg.set(message)
        status.write_text(json.dumps({"stage":stage,"code":code}), encoding="utf8")

    def request(key):
        try:
            generate(key)
            events.put(("ready","合成成功，已保存试听。",None))
        except PlatformError as exc:
            code = exc.args[0]
            detail = {1004:"鉴权失败，请确认密钥属于中国站。",1008:"请检查可用余额。",2013:"请核对合成参数。"}.get(code,"请核对平台账户及语音权限。")
            events.put(("platform_error",f"MiniMax 返回 {code}。{detail}",code))
        except urllib.error.HTTPError as exc:
            events.put(("http_error",f"接口返回 HTTP {exc.code}。",exc.code))
        except urllib.error.URLError:
            events.put(("connection_error","连接失败，未自动重试。",None))
        except Exception as exc:
            events.put(("local_error","处理过程出错，未自动重试。",type(exc).__name__))

    def play():
        try:
            os.startfile(str(clip))
        except OSError:
            msg.set("音频已保存。请在 output/minimax 目录打开 MP3。")

    def poll():
        nonlocal busy
        try:
            stage,message,code=events.get_nowait()
        except Empty:
            window.after(150,poll)
            return
        busy=False
        button.configure(state="normal")
        if clip.is_file():
            update("ready","音频已保存。"+("词级字幕已生成。" if (DEST/"captions.json").is_file() else "尚无词级字幕。"))
            button.configure(text="再次播放",command=play)
            if not full:
                play()
        else:
            update(stage,message,code)
            entry.configure(state="normal")
            entry.focus_set()

    def submit():
        nonlocal busy
        if busy:
            return
        if clip.is_file():
            play()
            return
        value=entry.get().strip()
        if not re.fullmatch(r"[!-~]{16,}",value):
            update("invalid_input","没有收到完整密钥，可能含空格或中文标点。未发送。")
            return
        busy=True
        entry.delete(0,"end")
        entry.configure(state="disabled")
        button.configure(state="disabled")
        update("requesting","正在生成试听，请稍候。")
        threading.Thread(target=request,args=(value,),daemon=True).start()
        window.after(150,poll)

    button=ttk.Button(panel,text="生成整片配音" if full else "生成试听",command=submit)
    button.pack(anchor="e",pady=(6,0))
    window.protocol("WM_DELETE_WINDOW",lambda: None if busy else window.destroy())
    if clip.is_file():
        update("ready","已有试听音频，可以直接播放。")
        button.configure(text="播放",command=play)
    else:
        update("waiting","提交将调用一次语音接口，可能消耗账户额度。")
    window.after(200,entry.focus_force)
    window.mainloop()
    return 0


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dialog",action="store_true")
    parser.add_argument("--play",action="store_true")
    parser.add_argument("--check",action="store_true")
    args = parser.parse_args()
    if args.dialog:
        return preview_dialog()
    if args.check:
        stub = [{"timestamped_words":[{"word":"隔壁","time_begin":150,"time_end":480},
                                       {"word":"快","time_begin":480,"time_end":810}]}]
        assert captions(stub) == [dict(text="隔壁",startMs=150,endMs=480,timestampMs=315,confidence=None),
                                  dict(text="快",startMs=480,endMs=810,timestampMs=645,confidence=None)]
        try:
            captions([{"text":"隔壁快","time_begin":150,"time_end":810}])
        except ValueError:
            pass
        else:
            raise AssertionError("unexpected sentence timing")
        print("Offline caption conversion OK")
        return 0
    clip = DEST / "queue-preview.mp3"
    if not clip.is_file():
        print("MiniMax 中国站 · Speech 2.8 HD · 温暖少女 · 单次试音（会使用账户额度）")
        print(TEXT)
        key = os.environ.get("MINIMAX_API_KEY","").strip()
        if not key and args.play and sys.stdin.isatty():
            key = getpass.getpass("本机输入中国站 API Key，按回车合成。输入不回显，留空退出。").strip()
        if not key:
            print("未配置 MINIMAX_API_KEY，没有发起合成。")
            return 2
        clip = generate(key)
    print(clip)
    if args.play:
        os.startfile(str(clip))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except PlatformError as exc:
        print("MiniMax 返回状态码", exc.args[0])
    except urllib.error.HTTPError as exc:
        print("MiniMax 请求失败，HTTP", exc.code)
    except (OSError, TypeError, KeyError, ValueError) as exc:
        print(str(exc) if type(exc) is ValueError else "请求或文件处理失败，请检查网络和本地目录。")
    else:
        sys.exit(0)
    sys.exit(1)

