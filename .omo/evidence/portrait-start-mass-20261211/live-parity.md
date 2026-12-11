# Live-vs-local bundle parity — 2026-12-11 11:52

| slug | repo | live bundle | local dist | verdict |
|---|---|---|---|---|
| barrelclimb | BarrelClimb | index-BdtILueE.js | index-BdtILueE.js | MATCH |
| invaderline | InvaderLine | index-qKbqzH3x.js | index-qKbqzH3x.js | MATCH |
| gardenline | GardenLine | index-CO81SPx9.js | index-CO81SPx9.js | MATCH |
| lighttrail | lighttrail | index-B2M_7Uhq.js | index-B2M_7Uhq.js | MATCH |
| stormtube | stormtube | index-vOnlPmPK.js | index-vOnlPmPK.js | MATCH |
| twinstick | TwinStick | index-C0vXvUak.js | index-C0vXvUak.js | MATCH |
| questhall | QuestHall | index-DRLoEEpp.js | index-HSKHRlX1.js | DIFF |
| tunnelking | TunnelKing | index-CdJbKPL7.js | index-CdJbKPL7.js | MATCH |
| territory | Territory | index-hp9nmz_S.js | index-hp9nmz_S.js | MATCH |
| marblerun | MarbleRun | index-CLV8Ol4z.js | index-CLV8Ol4z.js | MATCH |
| apexgp | ApexGP | index-BhGuvsXs.js | index-BhGuvsXs.js | MATCH |
| cryptrunner | CryptRunner | index-PgVxY_aX.js | index-PgVxY_aX.js | MATCH |
| strikehall | StrikeHall | index-aUuzq5Lw.js | index-aUuzq5Lw.js | MATCH |
| skyjoust | SkyJoust | index-CV9ZOY9p.js | index-CV9ZOY9p.js | MATCH |
| rescuechopper | RescueChopper | index-CK1hdL7P.js | index-CK1hdL7P.js | MATCH |

DIFF on questhall: live serves index-DRLoEEpp.js (built from 911f50c), local/forge HEAD d4c6c33 builds index-HSKHRlX1.js — the portrait fix is committed but not live.
