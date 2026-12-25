// Eigene Klassen dieses Raums, einmal in die Seite gehängt (Vorsilbe nz- für Nachtzug)
const CSS = `
.nz-plan { display: grid; grid-template-columns: 34px 1fr 1fr; gap: 6px; align-items: center; }
.nz-plan b { font: 400 24px/1 var(--titel); color: var(--akzent-hell); text-align: center; }
.nz-feld { min-height: 40px; padding: 7px 4px 5px; border: 1px solid var(--akzent-dunkel); border-radius: 3px; background: var(--flaeche); color: var(--elfenbein); font: 600 15px/1.15 var(--ui); }
.nz-feld.leer { color: #9a9078; font-weight: 400; } .nz-feld.sel { border-color: var(--akzent-hell); box-shadow: 0 0 0 2px var(--akzent-hell); }
.nz-wahl { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; margin: 10px 0; min-height: 88px; }
.nz-wahl.zwei { grid-template-columns: 1fr 1fr; } .nz-feld.weg { opacity: .38; }
.nz-tafel { font: 400 14px/1.3 var(--ui); } .nz-tafel table { font-size: 14px; } .nz-tafel td, .nz-tafel th { padding: 5px 2px 3px; text-align: center; font-variant-numeric: tabular-nums; }
.nz-tafel h4 { text-align: center; }
.nz-buch td { font: 400 19px/1.2 var(--hand); color: var(--blautinte); }
.nz-lampen { display: inline-flex; gap: 5px; vertical-align: middle; }
.nz-lampe { position: relative; width: 24px; height: 24px; border-radius: 50%; border: 2px solid #1a130c; background: #fff6dc; display: inline-block; vertical-align: middle; }
.nz-lampe.f1 { background: linear-gradient(transparent 42%, #10100c 42% 58%, transparent 58%), #3fd87c; }
.nz-lampe.f2 { background: linear-gradient(transparent 42%, #10100c 42% 58%, transparent 58%), linear-gradient(90deg, transparent 42%, #10100c 42% 58%, transparent 58%), #f0473a; }
.nz-schloss { display: flex; gap: 6px; justify-content: center; margin: 12px 0; }
.nz-schloss span { width: 44px; height: 54px; display: grid; place-items: center; font: 400 31px/1 var(--titel); color: var(--tinte); border-radius: 4px; border: 2px solid var(--akzent-dunkel); background: linear-gradient(#b9a57c, #f4e8c9 45%, #b9a57c); }
.nz-tasten { display: flex; flex-wrap: wrap; justify-content: center; gap: 5px; }
.nz-tasten button { width: 32px; height: 44px; padding: 0; border-radius: 50% / 40%; border: 2px solid #a9adb3; background: radial-gradient(#26282b, #0b0c0e); color: #efe3c8; font: 400 18px/1 var(--maschine); }
.nz-tasten button.breit { width: 74px; border-radius: 20px; font-size: 14px; } .nz-tasten button:active { transform: translateY(3px); }
.nz-blatt { min-height: 82px; font: 400 21px/1.75 var(--maschine) !important; word-break: break-all; }
.nz-e { position: relative; top: -.24em; }
.nz-band { background: linear-gradient(#17181b, #2a2c31 50%, #17181b); color: #c9ced8; padding: 14px 10px; font: 400 21px/1.75 var(--maschine); letter-spacing: 1px; word-break: break-all; border: solid #55585f; border-width: 3px 0; margin: 8px 0; }
.nz-brosche { position: relative; border: 1px solid var(--akzent-dunkel); border-radius: 4px; overflow: hidden; } .nz-brosche img { display: block; width: 100%; }
.nz-brosche button { position: absolute; width: 46px; height: 46px; margin: -23px; border-radius: 50%; border: 2px solid transparent; background: transparent; padding: 0; }
.nz-brosche button.an { border-color: #cfe2ff; box-shadow: 0 0 14px #9cc4ff, inset 0 0 12px #9cc4ff; }
.nz-punkte { display: flex; gap: 10px; justify-content: center; margin: 12px; } .nz-punkte i { width: 14px; height: 14px; transform: rotate(45deg); border: 2px solid var(--akzent); } .nz-punkte i.an { background: var(--akzent-hell); }
.nz-kopf { display: flex; gap: 12px; align-items: center; margin-bottom: 12px; } .nz-kopf .p { width: 104px; flex: none; border: 2px solid var(--akzent); } .nz-kopf .p > * { display: block; width: 100%; }
.nz-satz { display: block; width: 100%; text-align: left; margin: 0 0 9px; padding: 11px 13px; border: 1px solid var(--akzent-dunkel); border-left: 4px solid var(--akzent); border-radius: 3px; background: var(--flaeche); color: var(--elfenbein); font: 400 18px/1.3 var(--text); }
.nz-satz.weg { border-left-color: var(--rot); } .nz-satz.weg q { text-decoration: line-through; opacity: .6; } .nz-satz q { quotes: "„" "“"; } .nz-satz i { display: block; margin-top: 7px; color: var(--akzent-hell); }
.nz-klage { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 7px; margin-bottom: 10px; padding-bottom: 9px; border-bottom: 1px solid var(--akzent-dunkel); }
.nz-klage small { grid-column: 1 / 3; font: 600 14px/1.1 var(--ui); color: var(--akzent-hell); } .nz-klage .ganz { grid-column: 1 / 3; }
`;
export function stil() {
  if (document.getElementById('nz-stil')) return;
  const s = document.createElement('style'); s.id = 'nz-stil'; s.textContent = CSS; document.head.append(s);
}
