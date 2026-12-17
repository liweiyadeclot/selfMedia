@echo off
setlocal
pushd "%~dp0"
python -I -X utf8 minimax_preview.py --dialog
if errorlevel 1 pause
popd
endlocal
