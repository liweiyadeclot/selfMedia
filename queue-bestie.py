"""One MiniMax request. No credentials are written to disk."""
import json
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import minimax_preview as api

api.DEST = api.DEST.parent / 'queue-v5' / 'speech'
lines=json.loads(Path(__file__).with_name('queue-bestie.json').read_text('utf8'))
api.TEXT=''.join(lines)
api.PAYLOAD.update(text=api.TEXT)
api.PAYLOAD['voice_setting']=dict(voice_id='Chinese (Mandarin)_Warm_Bestie', speed=1.02,vol=1.0,pitch=0)
if __name__=='__main__':
    api.preview_dialog(full=True)

