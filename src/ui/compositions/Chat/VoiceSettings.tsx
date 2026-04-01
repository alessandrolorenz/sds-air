import { IconSettings } from "icons";
import {
  Button,
  DialogBody,
  DialogButton,
  DialogTitle,
  SelectField,
  SelectItem,
  SliderField,
} from "primitives";
import { useEffect, useState } from "react";
import "./voicesettings.css";

// ── Types ───────────────────────────────────────────────────────────────────

export type VoiceSettingsData = {
  voice: string;
  rate: number;
  pitch: number;
  volume: number;
};

const VOICE_SETTINGS_KEY = "voiceSettings";

// ── Component ────────────────────────────────────────────────────────────────

/**
 * VoiceSettings
 *
 * A dialog button that opens a panel for configuring SpeechSynthesis settings.
 * Settings are persisted to localStorage under the key "voiceSettings" and
 * are read by useChatVoice's speakText() on every utterance.
 *
 * Replaces the shadcn/ui Dialog + Select + Slider implementation from
 * ai-chatbot-vercel/app/components/voice-settings.tsx using SDS-AIR primitives.
 *
 * @example
 * ```tsx
 * <VoiceSettings />
 * ```
 */
export function VoiceSettings() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  const [rate, setRate] = useState<number>(1);
  const [pitch, setPitch] = useState<number>(1);
  const [volume, setVolume] = useState<number>(1);

  useEffect(() => {
    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length > 0) {
        setVoices(available);
        // Only set default if nothing is selected yet
        setSelectedVoice((prev) => prev || available[0].name);
      }
    };

    // Voices may already be available synchronously (Safari)
    loadVoices();

    // Chrome/Edge fire onvoiceschanged asynchronously
    window.speechSynthesis.onvoiceschanged = loadVoices;

    // Restore saved settings
    const saved = localStorage.getItem(VOICE_SETTINGS_KEY);
    if (saved) {
      try {
        const { voice, rate: r, pitch: p, volume: v } = JSON.parse(
          saved,
        ) as VoiceSettingsData;
        if (voice) setSelectedVoice(voice);
        if (r !== undefined) setRate(r);
        if (p !== undefined) setPitch(p);
        if (v !== undefined) setVolume(v);
      } catch {
        // Ignore malformed settings
      }
    }

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const saveSettings = () => {
    const settings: VoiceSettingsData = {
      voice: selectedVoice,
      rate,
      pitch,
      volume,
    };
    localStorage.setItem(VOICE_SETTINGS_KEY, JSON.stringify(settings));

    // Play a test utterance with the new settings
    const utterance = new SpeechSynthesisUtterance(
      "This is a test of the current voice settings.",
    );
    const voiceObj = voices.find((v) => v.name === selectedVoice);
    if (voiceObj) utterance.voice = voiceObj;
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <DialogButton
      label="Voice Settings"
      variant="neutral"
      icon={<IconSettings size="16" />}
    >
      <DialogTitle elementType="h2">Voice Settings</DialogTitle>
      <DialogBody>
        <div className="voice-settings-form">
          {/* Voice selector */}
          <div className="voice-settings-field">
            <SelectField
              label="Voice"
              selectedKey={selectedVoice}
              onSelectionChange={(key) => setSelectedVoice(String(key))}
            >
              {voices.map((voice) => (
                <SelectItem key={voice.name} id={voice.name}>
                  {voice.name} ({voice.lang})
                </SelectItem>
              ))}
            </SelectField>
          </div>

          {/* Rate slider */}
          <div className="voice-settings-field">
            <SliderField
              label="Rate"
              minValue={0.5}
              maxValue={2}
              step={0.1}
              value={rate}
              onChange={(v) => setRate(typeof v === "number" ? v : v[0])}
              showOutput
            />
            <div className="voice-settings-slider-labels">
              <span>Slow</span>
              <span>Normal</span>
              <span>Fast</span>
            </div>
          </div>

          {/* Pitch slider */}
          <div className="voice-settings-field">
            <SliderField
              label="Pitch"
              minValue={0.5}
              maxValue={2}
              step={0.1}
              value={pitch}
              onChange={(v) => setPitch(typeof v === "number" ? v : v[0])}
              showOutput
            />
            <div className="voice-settings-slider-labels">
              <span>Low</span>
              <span>Normal</span>
              <span>High</span>
            </div>
          </div>

          {/* Volume slider */}
          <div className="voice-settings-field">
            <SliderField
              label="Volume"
              minValue={0}
              maxValue={1}
              step={0.1}
              value={volume}
              onChange={(v) => setVolume(typeof v === "number" ? v : v[0])}
              showOutput
            />
            <div className="voice-settings-slider-labels">
              <span>Quiet</span>
              <span>Medium</span>
              <span>Loud</span>
            </div>
          </div>

          {/* Save & Test */}
          <div className="voice-settings-actions">
            <Button variant="primary" onPress={saveSettings}>
              Save &amp; Test
            </Button>
          </div>
        </div>
      </DialogBody>
    </DialogButton>
  );
}