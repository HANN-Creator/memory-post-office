import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { fonts } from '../theme';

const fanOutline = require('../../assets/images/attention-fan/fan-outline.png');
const regions = [
  { id: '1', label: '안쪽 왼쪽', mask: require('../../assets/images/attention-fan/regions/region-1.png'), d: 'M 160 38 L 126 58 L 89 86 L 63 112 L 45 137 L 31 165 L 22 199 L 21 233 L 25 258 L 41 299 L 62 331 L 98 370 L 138 404 L 171 417 L 203 423 L 232 423 L 255 419 L 297 401 L 312 390 L 312 384 L 285 374 L 272 361 L 271 343 L 283 306 L 291 303 L 321 303 L 342 310 L 351 328 L 352 355 L 369 331 L 379 309 L 385 286 L 385 256 L 374 228 L 353 204 L 329 192 L 301 190 L 272 201 L 254 217 L 249 231 L 265 230 L 281 236 L 292 248 L 298 265 L 298 275 L 291 291 L 262 317 L 226 331 L 189 332 L 152 319 L 126 299 L 102 269 L 84 231 L 78 202 L 79 167 L 87 137 L 104 102 L 127 71 Z' },
  { id: '2', label: '위쪽', mask: require('../../assets/images/attention-fan/regions/region-2.png'), d: 'M 285 24 L 249 18 L 224 19 L 201 23 L 170 34 L 144 56 L 120 83 L 91 133 L 80 181 L 82 213 L 89 238 L 104 268 L 124 294 L 145 312 L 165 323 L 192 330 L 217 330 L 236 326 L 274 306 L 288 291 L 295 277 L 294 258 L 280 238 L 260 232 L 250 233 L 227 243 L 210 241 L 194 233 L 176 211 L 169 187 L 171 160 L 187 128 L 208 105 L 229 90 L 255 79 L 274 75 L 300 75 L 344 89 L 376 109 L 398 128 L 376 91 L 345 57 L 318 38 Z' },
  { id: '3', label: '오른쪽', mask: require('../../assets/images/attention-fan/regions/region-3.png'), d: 'M 232 91 L 215 102 L 197 119 L 175 155 L 171 175 L 172 191 L 185 221 L 203 236 L 216 240 L 230 240 L 245 233 L 252 216 L 268 201 L 282 193 L 308 187 L 336 192 L 354 202 L 370 218 L 382 239 L 388 259 L 388 282 L 380 313 L 354 357 L 382 361 L 386 368 L 459 315 L 439 231 L 423 183 L 401 133 L 354 97 L 309 79 L 270 78 Z' },
  { id: '4', label: '손잡이', mask: require('../../assets/images/attention-fan/regions/region-4.png'), d: 'M 286 306 L 278 336 L 279 355 L 292 369 L 317 381 L 317 413 L 346 416 L 363 428 L 482 614 L 500 632 L 507 635 L 521 634 L 526 628 L 528 616 L 517 591 L 376 416 L 371 399 L 377 369 L 347 359 L 344 333 L 339 320 L 333 314 L 311 307 Z' },
  { id: '5', label: '바깥쪽', mask: require('../../assets/images/attention-fan/regions/region-5.png'), d: 'M 233 9 L 189 17 L 145 36 L 92 72 L 58 104 L 38 131 L 22 163 L 13 198 L 12 233 L 17 262 L 29 294 L 51 330 L 73 356 L 105 387 L 142 417 L 197 455 L 243 481 L 328 420 L 316 421 L 243 474 L 232 469 L 160 423 L 103 377 L 72 346 L 50 318 L 36 294 L 24 263 L 19 237 L 19 205 L 31 159 L 45 133 L 62 110 L 94 79 L 114 64 L 170 31 L 204 20 L 231 16 L 263 17 L 303 28 L 333 45 L 371 81 L 407 140 L 441 230 L 461 314 L 458 319 L 385 371 L 381 381 L 468 318 L 451 244 L 428 174 L 405 123 L 374 75 L 344 45 L 308 23 L 275 12 Z' },
  { id: '6', label: '아래쪽', mask: require('../../assets/images/attention-fan/regions/region-6.png'), d: 'M 313 421 L 308 416 L 311 395 L 274 415 L 237 425 L 192 424 L 149 412 L 242 472 Z' },
] as const;

type Props = { width: number; height: number; color: string; disabled?: boolean; onChanged: (hasColor: boolean) => void };

export function FanColoringBoard({ width, height, color, disabled = false, onChanged }: Props) {
  const [fills, setFills] = useState<Partial<Record<(typeof regions)[number]['id'], string>>>({});
  const artStyle = { position: 'absolute' as const, left: 0, top: 0, width, height };

  function paint(id: (typeof regions)[number]['id']) {
    if (disabled) return;
    const next = { ...fills, [id]: color };
    setFills(next);
    onChanged(true);
  }

  function clear() {
    setFills({});
    onChanged(false);
  }

  return <View>
    <View style={[styles.board, { width, height }]} accessible accessibilityLabel="검은 선으로 나뉜 부채 색칠판. 색을 고른 뒤 부채 안의 칸을 직접 터치해 색칠하세요.">
      <Image source={fanOutline} style={artStyle} resizeMode="stretch" accessible={false} />
      {regions.map(region => fills[region.id] && <View key={`fill-${region.id}`} pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image source={region.mask} style={[artStyle, { tintColor: fills[region.id] }]} resizeMode="stretch" accessible={false} />
      </View>)}
      <Svg width={width} height={height} viewBox="0 0 566 665" style={artStyle} accessible={false}>
        {regions.map(region => <Path key={`hit-${region.id}`} d={region.d} fill="#FFFFFF" fillOpacity={0.01} onPress={() => paint(region.id)} />)}
      </Svg>
      <View pointerEvents="none" style={styles.boardFrame} />
    </View>
    <Text style={styles.note}>색을 고른 뒤 부채 안의 칸을 직접 터치해 보세요.</Text>
    <Pressable accessibilityRole="button" accessibilityLabel="부채에 칠한 색 모두 지우기" disabled={disabled || Object.keys(fills).length === 0} onPress={clear}
      style={({ pressed }) => [styles.clear, (disabled || Object.keys(fills).length === 0) && styles.disabled, pressed && styles.pressed]}><Text style={styles.clearText}>색칠 지우기</Text></Pressable>
  </View>;
}

const styles = StyleSheet.create({
  board: { alignSelf: 'center', overflow: 'hidden', borderRadius: 22, backgroundColor: '#FFFFFF' },
  boardFrame: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: 22, borderWidth: 2, borderColor: '#E5D8B7' },
  note: { marginTop: 10, fontFamily: fonts.medium, fontSize: 15, lineHeight: 23, color: '#657058', textAlign: 'center', includeFontPadding: false },
  clear: { minHeight: 50, alignItems: 'center', justifyContent: 'center', marginTop: 10, borderRadius: 16, backgroundColor: '#F0F1E8' },
  clearText: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 26, color: '#687159', includeFontPadding: false },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.75 },
});
