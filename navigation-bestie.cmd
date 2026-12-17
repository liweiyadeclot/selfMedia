@echo off
setlocal
cd /d "%~dp0"
python navigation.py --bestie || exit /b 1
python navigation_mix.py || exit /b 1
cd remotion-queue
call .\node_modules\.bin\remotion.cmd render src/navigation.tsx Navigation ../output/navigation/navigation-bestie.mp4 --concurrency=3 --crf=16 --audio-bitrate=224k --license-key=free-license --log=error
