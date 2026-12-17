"""Narration settings for 代码观察人类. Keys live in Windows Credential Manager."""
from pathlib import Path
import getpass
import hashlib
import json
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent / 'work/voice-lab/lib'))
from win32ctypes.pywin32 import win32cred
import minimax_preview as api

TARGET = "CodeHuman/MiniMax/CN/Voice"
VOICE = dict(voice_id='Chinese (Mandarin)_Warm_Bestie', speed=1.02, vol=1.0, pitch=0)

def configured_key():
    record = win32cred.CredRead(TARGET, win32cred.CRED_TYPE_GENERIC)
    return record['CredentialBlob'].decode('utf-16-le')

def configure():
    value = getpass.getpass('MiniMax API key (hidden): ').strip()
    if not value.isascii() or not value.isprintable() or len(value)<16:
        raise SystemExit('Invalid key format')
    win32cred.CredWrite(dict(Type=win32cred.CRED_TYPE_GENERIC, TargetName=TARGET,
        UserName="MiniMax", CredentialBlob=value,
        Persist=win32cred.CRED_PERSIST_LOCAL_MACHINE),0)
    if configured_key()!=value:
        raise SystemExit('Credential check failed')
    print('Credential saved and verified')

def narrate(script,folder):
    api.TEXT=script
    api.PAYLOAD.update(text=script,model='speech-2.8-hd',voice_setting=VOICE.copy())
    digest=hashlib.sha256(json.dumps(api.PAYLOAD,sort_keys=True).encode()).hexdigest()[:20]
    api.DEST=Path(folder)/digest
    clip=api.DEST/'queue-preview.mp3'
    if not clip.exists():
        try:
            api.generate(configured_key())
        except api.PlatformError as exc:
            raise SystemExit('MiniMax status '+str(exc.args[0])) from None
    if not (clip.parent/'captions.json').exists():
        raise SystemExit('Speech cached, captions missing. Do not regenerate.')
    return clip

if __name__=='__main__':
    if sys.argv[1:]==['--configure']:
        configure()
