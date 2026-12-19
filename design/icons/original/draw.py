from pathlib import Path as P
def icon(name,pal,body):
 a,b,c=pal
 svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="1024" height="1024" role="img" aria-label="{name}">
 <defs>
 <linearGradient id="base" x1="0" y1="0" x2=".35" y2="1"><stop stop-color="{a}"/><stop offset=".57" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></linearGradient>
 <linearGradient id="rim" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".8"/><stop offset=".57" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity=".4"/></linearGradient>
 <linearGradient id="light" x2=".35" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#d3e7ff"/></linearGradient>
 <linearGradient id="sun" x2=".25" y2="1"><stop stop-color="#fff9af"/><stop offset=".48" stop-color="#ffd253"/><stop offset="1" stop-color="#ff9420"/></linearGradient>
 <filter id="shadow" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#08122c" flood-opacity=".36"/></filter>
 <path id="tile" d="M128 17C181 17 204 16 222 34S239 75 239 128 240 204 222 222 181 239 128 239 52 240 34 222 17 181 17 128 16 52 34 34 75 17 128 17Z"/>
 </defs>
 <use href="#tile" fill="url(#base)" filter="url(#shadow)"/>
 <use href="#tile" fill="none" stroke="url(#rim)" stroke-width="2.6"/>
 <g filter="url(#shadow)" stroke-linecap="round" stroke-linejoin="round">{body}</g></svg>'''
 folder=P('AppIcons')/name; folder.mkdir(exist_ok=True); (folder/(name+'.iconset')).mkdir(exist_ok=True);(folder/(name+'.svg')).write_text(svg)
icon('UMAD',['#41ecce','#028d88','#053950'],'''
<g transform="rotate(-9 120 123)">
<rect x="49" y="69" width="149" height="116" rx="18" fill="#8bffef" stroke="#ccfff5" stroke-width="3"/>
<path d="M51 101h145v17H51Z" fill="#176772"/></g>
<rect x="50" y="78" width="158" height="116" rx="17" fill="url(#light)"/>
<circle cx="96" cy="122" r="19" fill="#106178"/>
<path d="M64 171q1-25 32-25t32 25Z" fill="#106178"/>
<path d="M139 113h48m-48 19h28" stroke="#47889c" stroke-width="8"/>
<circle cx="180" cy="175" r="38" fill="#073f50" stroke="#f1fffa" stroke-width="5"/>
<path d="M161 176l13 13 25-29" stroke="#62ffcb" fill="none" stroke-width="10"/>''')
icon('gnes',['#ad93ff','#6745d6','#260963'],'''
<circle cx="112" cy="112" r="62" fill="#1e145b"/>
<path d="M61 133l32-27 30 20 36-42M123 126l16 42" stroke="#c7aaff" stroke-width="7" fill="none"/>
<circle cx="93" cy="106" r="12" fill="#e6e2ff"/><circle cx="123" cy="126" r="11" fill="#daccff"/>
<circle cx="147" cy="96" r="13" fill="url(#sun)"/>
<path d="M159 159l44 44" stroke="#27143b" stroke-width="31"/><path d="M164 164l39 39" stroke="url(#sun)" stroke-width="24"/>
<circle cx="112" cy="112" r="61" stroke="url(#light)" stroke-width="15" fill="none"/>
<path d="M71 94q9-20 29-24" stroke="#fff" opacity=".46" stroke-width="5" fill="none"/>''')
icon('MacAdminsPython',['#51c9ff','#1967bc','#0b2158'],'''
<path d="M110 71h-5q-35 0-35 36v36q0 36 35 36h53q30 0 30-27t-30-27h-13" stroke="#0c357a" stroke-width="42" fill="none"/>
<path d="M110 71h-5q-35 0-35 36v36q0 36 35 36h53q30 0 30-27t-30-27h-13" stroke="url(#light)" stroke-width="33" fill="none"/>
<path d="M109 125h-4q-30 0-30 27" stroke="#0c357a" stroke-width="44" fill="none" transform="translate(-14 0)"/>
<path d="M161 71h-19" stroke="#0c357a" stroke-width="44"/>
<path d="M157 71q31 0 31 27t-31 27H91q-30 0-30 27t30 28" stroke="#0c357a" stroke-width="44" fill="none"/>
<path d="M157 71q31 0 31 27t-31 27H91q-30 0-30 27t30 28" stroke="url(#sun)" stroke-width="33" fill="none"/>
<path d="M72 173q9 6 33 6h44" stroke="url(#light)" stroke-width="33" fill="none"/>
<rect x="76" y="48" width="50" height="43" rx="18" fill="#fff"/><circle cx="108" cy="66" r="5" fill="#10345d"/>
<rect x="130" y="49" width="49" height="42" rx="18" fill="#fff6a7"/><circle cx="147" cy="66" r="5" fill="#523410"/>''')
