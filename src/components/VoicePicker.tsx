import type { Avatar } from '../lib/data';
import { say } from '../lib/voice/voice';
import { VOICES, voiceSample, type VoiceId } from '../lib/voice/voices';
import { SpeakerIcon } from './icons';
import { Monty } from './Monty';
import './ui.css';

/** Girl or boy Monty; tapping one plays a short hello in that voice. */
export function VoicePicker({ value, onChange, colour, nickname }: { value: VoiceId; onChange: (v: VoiceId) => void; colour: Avatar; nickname: string }) {
  return (
    <div className="voice-pick" role="radiogroup" aria-label="Monty's voice">
      {VOICES.map((v) => (
        <button
          key={v.id}
          type="button"
          role="radio"
          aria-checked={value === v.id}
          onClick={() => {
            onChange(v.id);
            say(voiceSample(v.id, nickname), { voice: v.id, names: [nickname.trim()], patience: 12000 });
          }}
        >
          <Monty colour={colour} size={36} title="" />
          <span>
            <strong>{v.name}</strong>
            <small>{v.blurb}</small>
          </span>
          <SpeakerIcon />
        </button>
      ))}
    </div>
  );
}
