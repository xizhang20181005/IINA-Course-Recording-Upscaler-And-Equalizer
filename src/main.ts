/// <reference types="iina-plugin-definition" />

const { core, mpv, http, file, sidebar, menu, event: iinaEvent } = iina;

type EnhancementMode = "lecture" | "action";
type EnhancementPreset = "low" | "medium" | "high" | "ultra";

interface PluginSettings {
  enabled: boolean;
  mode: EnhancementMode;
  preset: EnhancementPreset;
}

enum ShaderId {
  FSRCNNX_8 = "FSRCNNX_8",
  FSRCNNX_16 = "FSRCNNX_16",
  SSimSuperRes = "SSimSuperRes",
}

interface ShaderConfig {
  url: string;
  local: string;
  mpvPath: string;
}

const PLUGIN_ID = "com.xizhang.iina-course-recording-upscaler-and-equalizer";
const PLUGIN_DATA_DIR = `~/Library/Application Support/com.colliderli.iina/plugins/.data/${PLUGIN_ID}`;
const SETTINGS_FILE = "@data/settings.json";

const SHADERS: Record<ShaderId, ShaderConfig> = {
  [ShaderId.FSRCNNX_8]: {
    url: "https://github.com/igv/FSRCNN-TensorFlow/releases/download/1.1/FSRCNNX_x2_8-0-4-1.glsl",
    local: "@data/FSRCNNX_x2_8-0-4-1.glsl",
    mpvPath: `${PLUGIN_DATA_DIR}/FSRCNNX_x2_8-0-4-1.glsl`,
  },
  [ShaderId.FSRCNNX_16]: {
    url: "https://github.com/igv/FSRCNN-TensorFlow/releases/download/1.1/FSRCNNX_x2_16-0-4-1.glsl",
    local: "@data/FSRCNNX_x2_16-0-4-1.glsl",
    mpvPath: `${PLUGIN_DATA_DIR}/FSRCNNX_x2_16-0-4-1.glsl`,
  },
  [ShaderId.SSimSuperRes]: {
    url: "https://gist.githubusercontent.com/igv/2364ffa6e81540f29cb7ab4c9bc05b6b/raw/SSimSuperRes.glsl",
    local: "@data/SSimSuperRes.glsl",
    mpvPath: `${PLUGIN_DATA_DIR}/SSimSuperRes.glsl`,
  },
};

const AUDIO_FILTERS: Record<EnhancementMode, string> = {
  lecture:
    "lavfi=[highpass=f=80,equalizer=f=300:t=q:w=1.5:g=-2,equalizer=f=2500:t=q:w=1.2:g=4,equalizer=f=4500:t=q:w=1.5:g=3,acompressor=threshold=-20dB:ratio=3:attack=5:release=100]",
  action:
    "lavfi=[highpass=f=60,equalizer=f=150:t=q:w=1.2:g=2,equalizer=f=3000:t=q:w=1.5:g=2,acompressor=threshold=-18dB:ratio=2.5:attack=10:release=150]",
};

const DEFAULT_SETTINGS: PluginSettings = {
  enabled: true,
  mode: "lecture",
  preset: "high",
};

let state: PluginSettings = { ...DEFAULT_SETTINGS };

function loadSettings(): void {
  try {
    if (file.exists(SETTINGS_FILE)) {
      const raw = file.read(SETTINGS_FILE);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PluginSettings>;
        if (typeof parsed.enabled === "boolean") {
          state.enabled = parsed.enabled;
        }
        if (parsed.mode === "lecture" || parsed.mode === "action") {
          state.mode = parsed.mode;
        }
        if (
          parsed.preset === "low" ||
          parsed.preset === "medium" ||
          parsed.preset === "high" ||
          parsed.preset === "ultra"
        ) {
          state.preset = parsed.preset;
        }
      }
    }
  } catch (err) {
    console.error("Failed to load settings:", err);
  }
}

function saveSettings(): void {
  try {
    file.write(SETTINGS_FILE, JSON.stringify(state, null, 2));
  } catch (err) {
    console.error("Failed to save settings:", err);
  }
}

async function ensureShader(shaderId: ShaderId): Promise<boolean> {
  const config = SHADERS[shaderId];
  if (file.exists(config.local)) {
    return true;
  }

  try {
    await http.download(config.url, config.local);
    return true;
  } catch (err) {
    console.error(`Failed to silently download shader ${shaderId}:`, err);
    return false;
  }
}

function getShadersForPreset(preset: EnhancementPreset): ShaderId[] {
  switch (preset) {
    case "low":
      return [];
    case "medium":
      return [ShaderId.FSRCNNX_8];
    case "high":
      return [ShaderId.FSRCNNX_16];
    case "ultra":
      return [ShaderId.FSRCNNX_16, ShaderId.SSimSuperRes];
  }
}

async function applyEnhancements(showOsd = true): Promise<void> {
  try {
    mpv.command("change-list", ["glsl-shaders", "clr", ""]);
    mpv.command("af", ["clr", ""]);

    if (!state.enabled) {
      mpv.set("profile", "default");
      if (showOsd) {
        core.osd("Course Enhancer: Off");
      }
      updateSidebar();
      return;
    }

    // Apply audio equalizer for the selected mode
    mpv.set("af", AUDIO_FILTERS[state.mode]);

    // Apply video shaders for the selected preset
    const requiredShaders = getShadersForPreset(state.preset);
    if (requiredShaders.length === 0) {
      mpv.set("profile", "default");
    } else {
      mpv.set("profile", "gpu-hq");
      for (const shaderId of requiredShaders) {
        const ok = await ensureShader(shaderId);
        if (ok) {
          mpv.command("change-list", [
            "glsl-shaders",
            "append",
            SHADERS[shaderId].mpvPath,
          ]);
        }
      }
    }

    if (showOsd) {
      const modeLabel = state.mode === "lecture" ? "Lecture" : "Action";
      const presetLabel =
        state.preset.charAt(0).toUpperCase() + state.preset.slice(1);
      core.osd(`Course Enhancer: ${modeLabel} (${presetLabel})`);
    }

    updateSidebar();
  } catch (err) {
    console.error("Failed to apply enhancements:", err);
  }
}

function updateSidebar(): void {
  try {
    sidebar.postMessage("update", state);
  } catch {
    // Expected when sidebar is not currently open
  }
}

function initializePlugin(): void {
  loadSettings();

  iinaEvent.on("iina.window-loaded", () => {
    sidebar.loadFile("ui/sidebar.html");

    sidebar.onMessage("ready", () => {
      updateSidebar();
    });

    sidebar.onMessage("toggleEnabled", (msg: { enabled: boolean }) => {
      state.enabled = Boolean(msg.enabled);
      saveSettings();
      applyEnhancements(true);
    });

    sidebar.onMessage("setMode", (msg: { mode: EnhancementMode }) => {
      if (msg.mode === "lecture" || msg.mode === "action") {
        state.mode = msg.mode;
        saveSettings();
        applyEnhancements(true);
      }
    });

    sidebar.onMessage("setPreset", (msg: { preset: EnhancementPreset }) => {
      if (
        msg.preset === "low" ||
        msg.preset === "medium" ||
        msg.preset === "high" ||
        msg.preset === "ultra"
      ) {
        state.preset = msg.preset;
        saveSettings();
        applyEnhancements(true);
      }
    });

    applyEnhancements(false);
  });

  menu.addItem(
    menu.item("Open Course Enhancer", () => {
      sidebar.show();
    })
  );
}

try {
  initializePlugin();
} catch (error) {
  console.error("Plugin failed to initialize:", error);
}
