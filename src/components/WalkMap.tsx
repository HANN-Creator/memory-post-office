import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import type { WalkCourse } from '../data/walks';
import { PREVIEW_AVOID_ZONES } from '../features/walk/previewAvoidance';
import { fonts } from '../theme';

const mainRoads = [
  'M-40 5C68 74 109 133 209 174S316 206 425 271',
  'M-40 20C65 92 108 149 205 188S321 226 428 286',
  'M277-30 241 63 207 152 179 220 124 259 47 405 12 482-27 580',
  'M409 77 367 163 330 270 286 343 247 450 200 580',
  'M-20 392Q76 430 158 423L165 410 240 416 245 405Q282 424 307 421L409 454',
  'M-10 512 81 536 170 540 244 564 405 578',
];
const smallRoads = [
  'M-15 69 62 4 109-25', 'M-15 112 104 10 143-22', 'M-17 157 143 18 163-20',
  'M15-10 98 64 173 105 241 129 327 165 405 210',
  'M49-16 130 59 188 85 256 112 345 147 410 187',
  'M91-17 162 48 211 62 276 93 363 128 408 155',
  'M137-10 180 31 230 42 286 72 390 104',
  'M199-15 171 58 140 105 95 165 34 243-14 298',
  'M224-15 196 63 162 117 122 182 60 259-7 325',
  'M310-20 280 61 256 112 241 163', 'M342-20 315 51 289 125 268 184',
  'M371-10 350 66 327 124 303 196', 'M401 5 381 83 359 145 334 211',
  'M298 11 401 51', 'M288 40 395 78', 'M276 68 381 108',
  'M-10 193 47 217 92 251 124 259 185 270Q224 277 260 306L276 259 308 273 330 270',
  'M-10 233 26 249 69 284 108 289 161 304 198 312 246 334 286 343 337 340 403 366',
  'M-10 278 30 292 75 319 94 319 143 334 180 345 225 359 271 376 327 381 410 410',
  'M-15 321 37 343 75 353 114 365 158 375 204 387 255 396',
  'M-15 357 57 378 100 391 147 398 165 410',
  'M47 217 62 175 91 134 120 92', 'M92 251 114 212 142 171 161 145',
  'M124 259 143 218 167 179', 'M161 304 185 270 204 229 217 196',
  'M198 312 218 273 241 220 251 205', 'M260 306 285 213',
  'M75 319 47 405', 'M143 334 114 420', 'M180 345 165 410', 'M225 359 204 414',
  'M337 340 307 421', 'M366 319 351 371 333 430', 'M394 329 379 387 360 437',
  'M330 270 361 281 407 294', 'M313 299 354 310 410 324',
  'M47 405 77 420 54 486 32 523', 'M105 426 85 481 66 531',
  'M142 426 130 472 110 537', 'M177 412 158 474 138 538',
  'M211 414 193 481 169 540', 'M240 416 225 479 204 551',
  'M286 422 268 483 241 561', 'M319 425 303 481 279 569',
  'M352 437 334 491 310 575', 'M385 447 364 501 339 576',
  'M23 454 91 478 158 474 225 479 303 481 409 516',
  'M12 482 70 503 146 506 216 515 289 514 401 547',
  'M30 551 84 570 159 570', 'M84 0 77 42', 'M123 4 110 70',
];
const buildings = [
  [47,126,19,27,-40],[77,104,16,29,-40],[100,125,18,23,-35],[45,179,27,18,30],
  [122,50,16,26,-43],[153,71,20,16,30],[187,101,14,28,24],[215,116,15,23,24],
  [270,145,17,27,22],[300,153,15,30,22],[332,177,16,33,22],[362,204,17,25,22],
  [62,239,18,26,33],[106,218,16,24,32],[143,275,17,19,20],[187,284,18,21,22],
  [215,248,13,23,23],[233,280,14,18,22],[294,286,12,20,23],[349,293,14,15,20],
  [86,340,16,22,20],[123,348,19,16,18],[163,358,17,15,18],[201,365,18,13,20],
  [282,387,18,22,20],[343,395,14,22,20],[77,444,14,24,19],[109,446,15,29,17],
  [146,439,13,28,17],[178,443,14,23,18],[210,438,12,28,17],[245,448,17,24,18],
  [279,444,13,23,18],[310,451,15,25,18],[340,463,14,23,18],
  [86,509,14,18,18],[119,512,16,20,18],[154,512,15,21,18],[185,519,14,22,18],
  [218,527,15,23,18],[251,520,14,27,18],[284,529,14,27,18],[321,534,14,24,18],
];
function Pin({ x, y, label, avoid = false }: { x: number; y: number; label: string; avoid?: boolean }) {
  const color = avoid ? '#D98F70' : '#DAB45C';
  return <G transform={`translate(${x},${y})`}>
    <Path d="M0 12v12" stroke={color} strokeWidth={3} strokeLinecap="round" />
    <Circle r={14} fill="#FFFFFF" stroke={color} strokeWidth={2.8} />
    {avoid ? <Path d="m-4-4 8 8m0-8-8 8" stroke={color} strokeWidth={2.2} strokeLinecap="round" /> : <SvgText y={5} textAnchor="middle" fill="#A78329" fontSize={16} fontFamily={fonts.bold}>{label}</SvgText>}
  </G>;
}

export function WalkMap({ course, height = 350, showNotice = true }: { course?: WalkCourse; height?: number; showNotice?: boolean }) {
  const [focused, setFocused] = useState(false);
  const { width } = useWindowDimensions();
  const sceneHeight = height * 390 / Math.min(width, 480);
  const yScale = sceneHeight / 560;
  return <View style={[styles.map, { height }]}>
    <View accessible accessibilityLabel={course ? `예시 지도, ${course.title} 경로. 실제 길 안내가 아닙니다.` : '예시 동네 지도. 코스를 고르면 경로가 표시됩니다.'} style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox={`0 0 390 ${sceneHeight}`}>
        <Rect width={390} height={sceneHeight} fill="#EFF1E9" />
        <G transform={focused ? `translate(-251 ${-85 * yScale}) scale(1.35)` : undefined}>
          <G transform={`scale(1 ${yScale})`}>
          <Path d="m165 189 27 13-20 45-30-9Z" fill="#DBE5CD" />
          <Path d="m8 326 44 20-18 43-40-13Z" fill="#E8EBE5" />
          <Path d="m101 438 18 6-11 36-16-5Z" fill="#E7ECDF" />
          <Path d="m-10 417 46 13-19 53-37-8Z" fill="#E4E7E2" />
          {buildings.map(([x,y,w,h,r], index) => <Rect key={index} x={x} y={y} width={w} height={h} rx={1} rotation={r} origin={`${x},${y}`} fill={index % 3 === 0 ? '#E9ECE7' : '#EBEDE9'} />)}
          {smallRoads.map((d, index) => <Path key={`s${index}`} d={d} fill="none" stroke="#FFFFFF" strokeWidth={3.2} strokeLinejoin="round" />)}
          {mainRoads.map((d, index) => <G key={`m${index}`}><Path d={d} fill="none" stroke="#E5E7E2" strokeWidth={10} /><Path d={d} fill="none" stroke="#FFFFFF" strokeWidth={7} /></G>)}
          {PREVIEW_AVOID_ZONES.map(zone => <Circle key={zone.id} cx={zone.x} cy={zone.y} r={zone.radius} fill="#F2B29D" fillOpacity={0.24} stroke="#CC866A" strokeWidth={1.2} strokeDasharray="4 3" />)}
          {course && <><Path d={course.path} fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /><Path d={course.path} fill="none" stroke="#F0BE49" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" /></>}
          </G>
          <Pin x={141} y={263 * yScale - 24} label="1" /><Pin x={75} y={351 * yScale - 24} label="2" />
          {PREVIEW_AVOID_ZONES.map(zone => <Pin key={zone.id} x={zone.x} y={zone.y * yScale - 24} label="×" avoid />)}
          {course?.visits.includes('flowers') && <Pin x={166} y={474 * yScale - 24} label="3" />}
          <Circle cx={330} cy={270 * yScale} r={26} fill="#FFF1C2" fillOpacity={0.8} /><Circle cx={330} cy={270 * yScale} r={9} fill="#FFD56A" stroke="#FFFFFF" strokeWidth={2.5} />
        </G>
      </Svg>
    </View>
    {showNotice && <Text style={styles.notice}>예시 지도</Text>}
    <Pressable accessibilityRole="button" accessibilityLabel={focused ? '전체 지도 보기' : '출발 지점 크게 보기'} accessibilityState={{ expanded: focused }} onPress={() => setFocused(!focused)} style={({ pressed }) => [styles.locate, pressed && { opacity: 0.7 }]}>
      <Svg width={25} height={25} viewBox="0 0 24 24" fill="none" stroke="#735B22" strokeWidth={1.7}><Circle cx={12} cy={12} r={7} /><Path d="M12 2v6m0 8v6M2 12h6m8 0h6" /><Circle cx={12} cy={12} r={2} fill="#735B22" stroke="none" /></Svg>
    </Pressable>
  </View>;
}
const styles = StyleSheet.create({
  map: { overflow: 'hidden', backgroundColor: '#F1F2F0' },
  notice: { position: 'absolute', top: 42, right: 22, fontFamily: fonts.medium, fontSize: 14, lineHeight: 22, color: '#777A71' },
  locate: { position: 'absolute', bottom: 35, right: 22, width: 48, height: 48, borderRadius: 24, backgroundColor: '#FFDA70', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#FFFDF3' },
});
