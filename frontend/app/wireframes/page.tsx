import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Project Wireframes',
  description: 'Low fidelity wireframes for the Nexora multiplayer game experience.',
};

function Bar({ className = '' }: { className?: string }) {
  return <span className={`block h-2 rounded-full bg-slate-300 ${className}`} aria-hidden="true" />;
}

function Box({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <div className={`rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 ${className}`}>
      {children}
    </div>
  );
}

function Lines({ count = 2 }: { count?: number }) {
  return (
    <div className="space-y-2" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <Bar key={index} className={index === count - 1 ? 'w-2/3' : 'w-full'} />
      ))}
    </div>
  );
}

function Action({ label }: { label: string }) {
  return <div className="rounded-md border-2 border-slate-400 bg-slate-200 px-3 py-2 text-center text-[10px] font-bold uppercase tracking-wide text-slate-600">{label}</div>;
}

function Frame({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <article className="rounded-2xl border border-slate-300 bg-white p-3 shadow-[0_15px_45px_-35px_rgba(15,23,42,.5)] sm:p-4">
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <h2 className="text-sm font-extrabold text-slate-900 sm:text-base">{title}</h2>
          <p className="mt-1 text-[10px] text-slate-500">{note}</p>
        </div>
        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-wider text-slate-500">Desktop</span>
      </div>
      <div className="wireframe-canvas rounded-xl bg-[#f4f5f3] p-2.5 sm:p-3">
        <div className="mx-auto max-w-[760px] overflow-hidden rounded-md border border-slate-300 bg-white shadow-sm">
          {children}
        </div>
      </div>
    </article>
  );
}

function MiniHeader({ right = 'Primary action' }: { right?: string }) {
  return (
    <div className="flex h-8 items-center justify-between border-b border-slate-200 px-3">
      <div className="flex items-center gap-1.5"><span className="h-4 w-4 rounded bg-slate-300" /><Bar className="w-14" /></div>
      <div className="hidden items-center gap-2 sm:flex"><Bar className="w-10" /><Bar className="w-12" /><Bar className="w-12" /></div>
      <span className="rounded border border-slate-300 px-2 py-1 text-[8px] font-bold text-slate-500">{right}</span>
    </div>
  );
}

function HomeFrame() {
  return (
    <Frame title="01 · Home" note="Discover the games and choose a path into a room">
      <MiniHeader right="Create game" />
      <div className="grid min-h-[168px] grid-cols-1 sm:grid-cols-[1.1fr_.9fr]">
        <div className="flex flex-col justify-center p-4 sm:p-5">
          <Bar className="mb-3 w-20" />
          <div className="space-y-2"><Bar className="h-4 w-11/12" /><Bar className="h-4 w-4/5" /></div>
          <Lines count={2} />
          <div className="mt-4 grid grid-cols-2 gap-2"><Action label="Create a game" /><Action label="Join a room" /></div>
        </div>
        <Box className="m-2 grid min-h-[120px] place-items-center text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:m-3">Hero game artwork</Box>
      </div>
      <div className="grid grid-cols-3 gap-2 border-t border-slate-200 p-2.5"><Box className="h-8"/><Box className="h-8"/><Box className="h-8"/></div>
    </Frame>
  );
}

function CreateFrame() {
  return (
    <Frame title="02 · Create a room" note="Set the player identity, game mode, and round format">
      <MiniHeader right="Join room" />
      <div className="p-3 sm:p-4">
        <Bar className="mb-2 h-3 w-40"/><Bar className="mb-4 w-64"/>
        <div className="grid gap-3 sm:grid-cols-[1.1fr_.9fr]">
          <Box className="space-y-2 p-3"><Bar className="w-28"/><Box className="h-7"/><Bar className="w-16"/><Box className="h-8"/><Bar className="w-20"/><div className="grid grid-cols-3 gap-1"><Box className="h-8"/><Box className="h-8"/><Box className="h-8"/></div><Action label="Create room"/></Box>
          <Box className="min-h-32 p-3"><Bar className="mb-2 w-24"/><Box className="grid h-24 place-items-center text-[9px] uppercase text-slate-400">Selected game preview</Box><div className="mt-2 grid grid-cols-3 gap-1"><Box className="h-5"/><Box className="h-5"/><Box className="h-5"/></div></Box>
        </div>
      </div>
    </Frame>
  );
}

function JoinFrame() {
  return (
    <Frame title="03 · Join a room" note="Enter the invite code and player name, or scan the host QR">
      <MiniHeader right="Host a game" />
      <div className="p-3 sm:p-4">
        <Bar className="mx-auto mb-2 h-3 w-40"/><Bar className="mx-auto mb-4 w-56"/>
        <div className="grid gap-3 sm:grid-cols-[1.1fr_.9fr]">
          <Box className="space-y-2 p-3"><Bar className="w-24"/><div className="grid grid-cols-6 gap-1">{Array.from({length:6},(_,i)=><Box key={i} className="grid h-8 place-items-center text-[10px] text-slate-400">{i+1}</Box>)}</div><Bar className="mt-3 w-16"/><Box className="h-8"/><Bar className="mt-2 w-20"/><Box className="h-8"/><Action label="Join arena"/></Box>
          <Box className="p-3"><Bar className="mb-2 w-24"/><Box className="mx-auto grid aspect-square max-w-28 place-items-center text-[9px] uppercase text-slate-400">QR code</Box><Lines count={3}/></Box>
        </div>
      </div>
    </Frame>
  );
}

function LobbyFrame() {
  return (
    <Frame title="04 · Lobby" note="Share the room code, check the roster, then the host starts the match">
      <MiniHeader right="Live · connected" />
      <div className="grid gap-2 p-2 sm:grid-cols-[.75fr_1.5fr_.75fr]">
        <Box className="space-y-2 p-2"><Bar className="w-16"/><Box className="h-16"/><Bar className="w-20"/><Box className="h-7"/></Box>
        <div className="space-y-2"><Box className="grid h-8 place-items-center text-[9px] uppercase text-slate-400">Room code · Copy · Invite</Box><Box className="grid h-24 place-items-center text-[9px] uppercase text-slate-400">Player staging area</Box><Action label="Host starts game"/></div>
        <Box className="space-y-1.5 p-2"><Bar className="mb-2 w-16"/>{['Player 1','Player 2','Player 3','Open seat'].map((x)=><div key={x} className="rounded border border-slate-200 px-2 py-1 text-[8px] text-slate-500">{x}</div>)}</Box>
      </div>
    </Frame>
  );
}

function GameFrame() {
  return (
    <Frame title="05 · Live game" note="Timer, question, answers, and standings stay synced in real time">
      <MiniHeader right="Live · connected" />
      <div className="grid gap-2 p-2 sm:grid-cols-[1fr_2fr_.9fr]">
        <Box className="grid min-h-32 place-items-center p-2 text-center text-[9px] uppercase text-slate-400">Question artwork</Box>
        <div className="space-y-2"><Box className="flex h-8 items-center justify-between px-2 text-[8px] text-slate-500"><span>Room code</span><span>Timer</span><span>Score</span></Box><Box className="space-y-2 p-3"><Bar className="mx-auto w-11/12"/><Bar className="mx-auto w-3/4"/><div className="grid grid-cols-2 gap-1.5 pt-2">{['Answer A','Answer B','Answer C','Answer D'].map((x)=><Box key={x} className="h-7 px-2 py-2 text-[8px] text-slate-400">{x}</Box>)}</div></Box></div>
        <Box className="space-y-2 p-2"><Bar className="w-20"/>{['#1 player','2 player','3 player'].map((x)=><Box key={x} className="h-6 px-2 py-1.5 text-[8px] text-slate-400">{x}</Box>)}</Box>
      </div>
    </Frame>
  );
}

function ResultsFrame({ tournament = false }: { tournament?: boolean }) {
  return (
    <Frame title={tournament ? '07 · Tournament' : '06 · Round results'} note={tournament ? 'Final standings and champion reveal' : 'Reveal the answer, compare points, and advance the round'}>
      <MiniHeader right="Live results" />
      <div className="p-3 sm:p-4"><Bar className="mx-auto mb-3 h-3 w-36"/><Box className="mx-auto grid h-20 max-w-52 place-items-center text-[9px] uppercase text-slate-400">{tournament ? 'Winner podium' : 'Correct answer reveal'}</Box><div className="mx-auto mt-3 grid max-w-sm grid-cols-3 gap-2">{['1st place','2nd place','3rd place'].map((x)=><Box key={x} className="space-y-2 p-2"><Bar className="w-10"/><Bar className="w-full"/><Bar className="w-2/3"/></Box>)}</div><div className="mx-auto mt-3 max-w-sm"><Action label={tournament ? 'Play again · Back to lobby' : 'Advance round'}/></div></div>
    </Frame>
  );
}

function ProfileFrame() {
  return (
    <Frame title="08 · Player profile" note="Identity, career stats, leaderboard position, and match history">
      <MiniHeader right="New game" />
      <div className="space-y-2 p-3 sm:p-4"><Box className="flex items-center gap-3 p-3"><span className="h-12 w-12 rounded-full border-2 border-dashed border-slate-300 bg-slate-100"/><div className="flex-1 space-y-2"><Bar className="w-28"/><Bar className="w-44"/></div><Action label="Edit profile"/></Box><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{['Games','Wins','Accuracy','Rank'].map((x)=><Box key={x} className="space-y-2 p-2"><Bar className="w-12"/><Bar className="w-8"/></Box>)}</div><Box className="space-y-2 p-3"><Bar className="w-24"/>{['Match history row','Match history row','Match history row'].map((x,i)=><div key={i} className="flex justify-between rounded border border-slate-200 p-2 text-[8px] text-slate-400"><span>{x}</span><span>score · date · rank</span></div>)}</Box></div>
    </Frame>
  );
}

export default function WireframesPage() {
  return (
    <main id="main" className="min-h-dvh bg-[#e9eae7] px-4 py-8 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        <header className="mb-7 flex flex-col gap-4 border-b border-slate-300 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-slate-500">Nexora · Product flow</p><h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Project wireframes</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">A low-fidelity map of each screen, from landing and room setup through live play and results.</p></div>
          <div className="flex flex-wrap gap-2 text-[10px] font-semibold text-slate-500"><span className="rounded-full border border-slate-300 bg-white px-3 py-1.5">01–03 Entry</span><span className="rounded-full border border-slate-300 bg-white px-3 py-1.5">04–05 Play</span><span className="rounded-full border border-slate-300 bg-white px-3 py-1.5">06–08 Results</span></div>
        </header>
        <div className="grid gap-4 xl:grid-cols-2">
          <HomeFrame/><CreateFrame/><JoinFrame/><LobbyFrame/><GameFrame/><ResultsFrame/><ResultsFrame tournament/><ProfileFrame/>
        </div>
        <footer className="mt-6 rounded-xl border border-slate-300 bg-white p-4 text-xs leading-relaxed text-slate-600"><strong className="text-slate-800">Core path:</strong> Home → Create or Join → Lobby → Live game → Round results → Tournament results. The wireframes show layout hierarchy and key actions; they are not final visual designs.</footer>
      </div>
    </main>
  );
}
