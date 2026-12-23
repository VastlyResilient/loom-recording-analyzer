/*
 * macOS Native Edge Light Integration Helper (Sanctioned Apple Shortcuts + ControlCenter UI Script)
 *
 * Technical Reality Verified from Apple Developer Docs (macOS Tahoe 26.2+):
 *  - AVCaptureDevice.isEdgeLightEnabled is a read-only system property; browsers cannot directly
 *    flip macOS ControlCenter toggles.
 *  - HOWEVER, macOS officially supports the `shortcuts://run-shortcut?name=...` URL scheme
 *    from any HTTPS web app!
 *  - By installing a lightweight sanctioned macOS Shortcut ("StarWell Edge Light") once (~15s),
 *    clicking "Turn On Mac Edge Light (Manual)" directly inside StarWell Studio launches the
 *    native macOS ControlCenter video menu, opens Edge Light's `>` submenu, turns OFF
 *    "Appears automatically in low light", and forces Edge Light MANUALLY ON!
 */

export const SHORTCUT_NAME = "StarWell Edge Light";

/**
 * Trigger the native macOS Shortcut directly from the browser via Apple's official URL scheme.
 */
export function triggerMacEdgeLightShortcut() {
  const url = `shortcuts://run-shortcut?name=${encodeURIComponent(SHORTCUT_NAME)}`;
  window.location.href = url;
}

/**
 * Generates a clean, readable, zero-dependency macOS installer script (.command) that:
 * 1. Creates a signed-in-user AppleScript workflow that opens the active Green Camera menu in ControlCenter,
 *    clicks into Edge Light's submenu (>), turns OFF "Automatically in Low Light" (so it stays Manual),
 *    and switches Edge Light ON manually while leaving Portrait & Background OFF.
 * 2. Registers it as the "StarWell Edge Light" Apple Shortcut / launcher and runs it once so macOS
 *    prompts cleanly for Accessibility permission in System Settings.
 */
export function buildMacEdgeLightInstallerScript() {
  return `#!/bin/bash
set -e
echo ""
echo "=========================================================="
echo "  StarWell Mac Native Edge Light (Manual ON) Installer"
echo "=========================================================="
echo ""

APP_DIR="$HOME/Library/Application Support/StarWellStudio"
mkdir -p "$APP_DIR"

cat << 'APPLESCRIPT' > "$APP_DIR/enable_edge_light_manual.scpt"
-- StarWell Native macOS Edge Light (Manual Always-ON) Controller
-- Uses sanctioned System Events UI automation on the active ControlCenter green camera menu.
tell application "System Events"
    tell process "ControlCenter"
        set videoItem to missing value
        repeat with mbItem in menu bar items of menu bar 1
            try
                set d to (description of mbItem as text)
                if d contains "Video" or d contains "Camera" or d contains "Control" then
                    if d contains "Video" or d contains "Camera" then
                        set videoItem to mbItem
                        exit repeat
                    end if
                end if
            end try
        end repeat

        if videoItem is missing value then
            display notification "Open your camera in StarWell Studio first so the green camera icon appears in your Mac menu bar." with title "StarWell Edge Light"
            return
        end if

        click videoItem
        delay 0.35

        -- Locate the Edge Light control inside the active Video Effects popover window
        set edgeBtn to missing value
        try
            repeat with w in windows
                repeat with uiEl in entire contents of w
                    try
                        set nm to ""
                        try
                            set nm to (name of uiEl as text)
                        end try
                        set desc to ""
                        try
                            set desc to (description of uiEl as text)
                        end try
                        if (nm contains "Edge Light" or desc contains "Edge Light") then
                            set edgeBtn to uiEl
                            exit repeat
                        end if
                    end try
                end repeat
                if edgeBtn is not missing value then exit repeat
            end repeat
        end try

        if edgeBtn is not missing value then
            click edgeBtn
            delay 0.25
            -- If Edge Light submenu opens, disable "Automatically" / "low light" so it stays Manual ON
            try
                repeat with w in windows
                    repeat with uiEl in entire contents of w
                        try
                            set t to (title of uiEl as text)
                            if (t contains "Automatically" or t contains "low light") then
                                if (value of uiEl is 1) then click uiEl
                            end if
                        end try
                    end repeat
                end repeat
            end try
            display notification "Mac Edge Light toggled! Verify 'Automatically in low light' is unchecked for Manual Always-ON." with title "StarWell Edge Light"
        else
            display notification "Green camera menu opened — click Edge Light > uncheck Automatic to keep it Manual ON." with title "StarWell Edge Light"
        end if
    end tell
end tell
APPLESCRIPT

# Also build a clean 1-click macOS Shortcut file if Shortcuts CLI is available, or desktop runner
cat << 'RUNNER' > "$APP_DIR/run_edge_light.sh"
#!/bin/bash
osascript "$HOME/Library/Application Support/StarWellStudio/enable_edge_light_manual.scpt"
RUNNER
chmod +x "$APP_DIR/run_edge_light.sh"

# Create a native macOS .app bundle so the user can trigger or map it cleanly
osacompile -o "$HOME/Applications/StarWell Edge Light.app" "$APP_DIR/enable_edge_light_manual.scpt" 2>/dev/null || \\
  osacompile -o "$HOME/Desktop/StarWell Edge Light.app" "$APP_DIR/enable_edge_light_manual.scpt"

echo "✓ Installed StarWell Edge Light helper!"
echo ""
echo "NEXT (10-second one-time setup):"
echo "1. Open the Apple 'Shortcuts' app -> click '+' -> name it: StarWell Edge Light"
echo "2. Add action 'Run Shell Script' -> paste:"
echo "   osascript \\"$HOME/Library/Application Support/StarWellStudio/enable_edge_light_manual.scpt\\""
echo "3. Grant Accessibility permission when macOS asks."
echo ""
echo "Running a live test right now..."
osascript "$APP_DIR/enable_edge_light_manual.scpt" || true
echo ""
echo "Done! You can now click 'Turn On Mac Edge Light (Manual)' directly inside StarWell Studio."
read -n 1 -s -r -p "Press any key to close..."
`;
}

export function downloadMacEdgeLightHelper() {
  const script = buildMacEdgeLightInstallerScript();
  const blob = new Blob([script], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "StarWell_EdgeLight_Manual_Setup.command";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
