; LiquidLyrics custom NSIS hooks.
; Keep user-created themes and imported lyrics on uninstall.

!macro NSIS_HOOK_PREUNINSTALL
  DetailPrint "Preserving LiquidLyrics user themes and lyrics..."
  IfFileExists "$LOCALAPPDATA\fun.scraperdevbd.liquidlyrics\themes\*.*" 0 +2
    DetailPrint "User themes are preserved in $LOCALAPPDATA\fun.scraperdevbd.liquidlyrics"
!macroend

!macro NSIS_HOOK_POSTINSTALL
  DetailPrint "LiquidLyrics installed successfully."
!macroend
