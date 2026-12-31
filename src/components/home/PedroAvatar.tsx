import { monogram } from '@/components/common/monogram'

function Palette() {
  return <defs>
    <radialGradient id="av-sun" cx=".36" cy=".26" r=".77">
      <stop stopColor="#fff09b"/><stop offset=".56" stopColor="#ffca0a"/><stop offset="1" stopColor="#ec9103"/>
    </radialGradient>
    <radialGradient id="av-skin" cx=".36" cy=".34" r=".68">
      <stop stopColor="#ffdfa8"/><stop offset=".5" stopColor="#f6ae79"/><stop offset=".82" stopColor="#dc8255"/><stop offset="1" stopColor="#95442c"/>
    </radialGradient>
    <linearGradient id="av-neck" x2=".15" y2="1">
      <stop stopColor="#562514"/><stop offset=".58" stopColor="#af5231"/><stop offset="1" stopColor="#f29b64"/>
    </linearGradient>
    <linearGradient id="av-hair" x2=".24" y2="1">
      <stop stopColor="#564843"/><stop offset=".22" stopColor="#2e2829"/><stop offset=".7" stopColor="#16131a"/><stop offset="1" stopColor="#0e0c11"/>
    </linearGradient>
    <radialGradient id="av-shirt" cx=".35" cy=".08" r=".95">
      <stop stopColor="#464751"/><stop offset=".55" stopColor="#21212b"/><stop offset="1" stopColor="#090a10"/>
    </radialGradient>
    <radialGradient id="av-cheek"><stop stopColor="#ef6a56" stopOpacity=".53"/><stop offset="1" stopColor="#ef6a56" stopOpacity="0"/></radialGradient>
    <linearGradient id="av-glass" x2=".8" y2="1">
      <stop stopColor="#fff" stopOpacity=".43"/><stop offset=".4" stopColor="#fff" stopOpacity=".02"/><stop offset="1" stopColor="#6d8adb" stopOpacity=".14"/>
    </linearGradient>
    <linearGradient id="av-beard" x2="0" y2="1">
      <stop stopColor="#47251c" stopOpacity="0"/><stop offset="1" stopColor="#2e1918" stopOpacity=".74"/>
    </linearGradient>
    <clipPath id="av-bust"><circle cx="250" cy="252" r="203"/></clipPath>
    <clipPath id="av-eye"><path d="M-27 1C-22-20 18-24 27-1C20 18-18 19-27 1"/></clipPath>
  </defs>
}

function Eye({ x }: { x:number }) {
  return <g transform={`translate(${x} 220)`}>
    <g className="av-blink">
      <g clipPath="url(#av-eye)">
        <rect x="-29" y="-20" width="58" height="40" fill="#fff5de"/>
        <g className="av-iris">
          <circle r="16" fill="#301c19"/><circle r="13" cy="1" fill="#85431e"/>
          <circle r="10" fill="#160f12"/><circle cx="-5" cy="-6" r="4" fill="white"/>
          <circle cx="6" cy="5" r="1.8" fill="#ffedbb"/>
        </g>
      </g>
      <path d="M-27 1C-22-20 18-24 27-1" stroke="#44231d" strokeWidth="3" strokeLinecap="round" fill="none"/>
    </g>
    <path d="M-24 17Q0 31 22 15" fill="none" stroke="#9f512e" opacity=".45" strokeWidth="2"/>
  </g>
}

function Hair() {
  return <g>
    <path fill="url(#av-hair)" d="M135 217Q113 190 121 153Q109 129 128 106Q122 86 149 82Q153 59 182 57Q207 29 245 44Q276 24 302 47Q340 42 354 75Q382 80 378 112Q404 137 380 173L365 222L352 213Q353 161 331 140Q294 157 251 134Q216 152 172 136Q143 159 149 212Z"/>
    <path fill="url(#av-hair)" d="M131 125C115 88 158 64 190 65C201 29 266 29 285 66Q311 48 347 77Q387 102 346 137Q298 154 268 126Q238 151 188 130Q149 146 131 125"/>
    <g fill="none" strokeLinecap="round">
      <path stroke="#09090e" strokeWidth="8" opacity=".5" d="M143 128Q177 132 196 105M182 128Q232 134 254 81M239 130Q275 111 286 71M272 119Q311 141 337 106M345 136Q373 127 367 104"/>
      <path stroke="#806558" strokeWidth="4" opacity=".47" d="M149 97Q155 79 187 78M184 74Q213 41 252 52M255 56Q303 31 325 69M306 76Q337 64 353 88M201 99Q236 92 244 66"/>
      <path stroke="#ffd787" strokeWidth="2.8" d="M128 100Q134 73 162 69M175 61Q201 35 231 42M369 122Q392 135 378 158"/>
    </g>
  </g>
}

function Face() {
  return <g className="av-face">
    <Eye x={193}/><Eye x={307}/>
    <g fill="#271618" className="av-brows">
      <path d="M156 185Q173 151 219 173Q229 180 218 185Q184 174 156 185"/>
      <path d="M279 177Q319 151 344 184Q310 174 286 186Q274 188 279 177"/>
    </g>
    <path d="M246 230Q247 250 235 259Q237 271 255 270Q272 269 267 257L256 234" fill="url(#av-skin)"/>
    <path d="M235 263Q250 275 267 261" fill="none" stroke="#a35035" strokeWidth="3" strokeLinecap="round"/>
    <path d="M206 293Q224 274 250 283Q279 274 294 292Q271 284 250 290Q225 284 206 293" fill="#5e3428" opacity=".7"/>
    <path d="M216 296Q241 303 285 292Q253 326 216 296" fill="#b55041"/>
    <path d="M215 294Q249 306 285 291" stroke="#54211e" strokeWidth="4" strokeLinecap="round" fill="none"/>
    <path d="M239 306L258 305" stroke="#ffc194" strokeWidth="3" strokeLinecap="round"/>
    <path d="M238 316Q250 320 262 315L256 322H244Z" fill="#482527" opacity=".6"/>
    <g fill="none" stroke="#15121a" strokeWidth="7">
      <path d="M240 211Q250 204 260 211M146 208L126 192M354 208L374 192"/>
      {[193,307].map(x=><g key={x}>
        <circle cx={x} cy="219" r="46" fill="url(#av-glass)"/>
        <path d={`M${x-36} 200q10-21 35-21`} stroke="#fff" opacity=".62" strokeWidth="3" strokeLinecap="round"/>
        <circle cx={x} cy="219" r="49" stroke="#bc906a" strokeWidth="1.6"/>
      </g>)}
    </g>
  </g>
}

export function PedroAvatar() {
  return <svg className="pedro-avatar" viewBox="0 0 500 500" aria-hidden="true" focusable="false">
    <Palette/>
    <circle cx="250" cy="252" r="201" fill="url(#av-sun)"/>
    <g clipPath="url(#av-bust)">
      <path d="M64 466Q70 387 142 369L212 346H289L363 369Q430 384 444 466" fill="url(#av-shirt)"/>
      <path d="M184 358C168 436 340 433 317 357" stroke="#090a10" strokeWidth="13" fill="none"/>
      <path d="M206 291L200 350L186 359C191 417 309 416 314 359L298 350L292 291" fill="url(#av-neck)"/>
      <path d="M175 362C181 438 322 438 326 363M137 376L154 428M366 377L351 427" stroke="#595761" strokeWidth="3" opacity=".65" fill="none"/>
      <path d={monogram} transform="translate(308 389) scale(.46) skewX(-6)" fillRule="evenodd" fill="#ffcd29"/>
    </g>
    <g className="av-head">
      {[0,1].map(i=><g key={i} transform={i?'translate(500) scale(-1 1)':undefined}>
        <ellipse cx="129" cy="231" rx="25" ry="34" transform="rotate(-18 129 231)" fill="url(#av-skin)"/>
        <path d="M118 231Q116 206 135 223L133 247" fill="none" stroke="#b3593a" strokeWidth="6" strokeLinecap="round"/>
      </g>)}
      <path fill="url(#av-skin)" d="M132 190C127 101 165 70 250 70S373 103 368 189L361 259Q357 317 282 351Q250 365 217 351Q147 319 139 263Z"/>
      <ellipse cx="176" cy="261" rx="40" ry="23" fill="url(#av-cheek)"/>
      <ellipse cx="324" cy="261" rx="40" ry="23" fill="url(#av-cheek)"/>
      <path fill="url(#av-beard)" d="M138 227Q160 294 203 298Q250 334 299 296Q350 281 362 228L360 265Q354 323 281 352Q249 366 217 352Q146 318 139 263Z"/>
      <Hair/><Face/>
    </g>
  </svg>
}
