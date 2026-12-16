@echo off
REM Double-click this file to preview the site locally (works around the
REM file:// fetch restriction that blocks loading the content/*.md files).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
