'use client';

import { useEffect, useState } from 'react';
import { Save, SlidersHorizontal, Users } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { GamePicker } from '@/components/room/GamePicker';
import { SegmentedChoice, Stepper } from '@/components/room/SettingControls';
import { DURATION_CHOICES, MAX_PLAYERS, MIN_PLAYERS, ROUND_CHOICES } from '@/lib/game-catalog';
import type { Room, RoomSettings } from '@/lib/types';

export function HostSettingsModal({
  open,
  onClose,
  room,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  room: Room;
  onSave: (patch: RoomSettings) => void;
}) {
  const [draft, setDraft] = useState<RoomSettings>(room.settings);
  const minPlayers = Math.max(MIN_PLAYERS, room.players.length);

  useEffect(() => {
    if (open) setDraft(room.settings);
  }, [open, room.settings]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(room.settings);
  const valid =
    draft.maxPlayers >= Math.max(MIN_PLAYERS, room.players.length) &&
    draft.maxPlayers <= MAX_PLAYERS &&
    ROUND_CHOICES.includes(draft.rounds) &&
    DURATION_CHOICES.includes(draft.roundDuration);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Arena settings"
      description="Change the game or format before the first round starts. Everyone in the lobby sees the update instantly."
      size="lg"
    >
      <div className="space-y-6">
        <div>
          <p className="mb-2.5 flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Game mode
          </p>
          <GamePicker
            compact
            value={draft.gameId}
            onChange={(gameId) => setDraft((current) => ({ ...current, gameId }))}
            name="settings-game"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Max players
            </p>
            <Stepper
              value={draft.maxPlayers}
              min={minPlayers}
              max={MAX_PLAYERS}
              onChange={(maxPlayers) => setDraft((current) => ({ ...current, maxPlayers }))}
              label="max players"
            />
            <p className="mt-2.5 flex items-center gap-1.5 text-[12px] text-slate-500">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {room.players.length} already in the lobby, so the minimum is {minPlayers}.
            </p>
          </div>

          <div>
            <p className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Round timer
            </p>
            <SegmentedChoice
              name="settings-duration"
              value={draft.roundDuration}
              onChange={(roundDuration) => setDraft((current) => ({ ...current, roundDuration }))}
              columns={4}
              size="sm"
              ariaLabel="Seconds per round"
              options={DURATION_CHOICES.map((seconds) => ({ value: seconds, label: `${seconds}s` }))}
            />
            <p className="mt-2.5 text-[12px] text-slate-500">Shorter timers reward fast fingers.</p>
          </div>
        </div>

        <div>
          <p className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Rounds
          </p>
          <SegmentedChoice
            name="settings-rounds"
            value={draft.rounds}
            onChange={(rounds) => setDraft((current) => ({ ...current, rounds }))}
            columns={3}
            ariaLabel="Number of rounds"
            options={[
              { value: 3, label: '3 rounds', hint: 'Quick break' },
              { value: 5, label: '5 rounds', hint: 'Standard' },
              { value: 7, label: '7 rounds', hint: 'Office cup' },
            ]}
          />
        </div>

        {!valid && (
          <p role="alert" className="rounded-[14px] border border-rose-400/25 bg-rose-500/10 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-200">
            Those settings aren&apos;t valid for this lobby. Check the player count and try again.
          </p>
        )}

        <div className="flex flex-col-reverse gap-2.5 border-t border-white/[0.07] pt-5 sm:flex-row sm:justify-end">
          <Button variant="ghost" size="md" onClick={onClose} className="sm:min-w-[110px]">
            Cancel
          </Button>
          <Button
            size="md"
            disabled={!dirty || !valid}
            onClick={() => onSave(draft)}
            icon={<Save className="h-4 w-4" aria-hidden="true" />}
            className="sm:min-w-[160px]"
          >
            Save changes
          </Button>
        </div>
      </div>
    </Modal>
  );
}
