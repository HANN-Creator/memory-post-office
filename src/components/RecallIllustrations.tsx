import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import type { RecallArt } from '../data/recallPractice';
import initialSoundIconData from '../data/initialSoundIcons.json';
import { countryHintGlyphs, wordChoiceGlyphs, worksheetAtlases } from '../data/worksheetAtlases';
import { WorksheetAtlasPiece } from './WorksheetAtlasPiece';

const wood = '#925737';
const gold = '#E3A34E';
const ink = '#513D31';
const red = '#B75044';
const indigo = '#426769';
const paper = '#F9E5B0';

function ObjectDrawing({ item, variant }: { item: string; variant: number }) {
  const trim = [red, '#68814E', indigo, '#A16196'][variant];
  switch (item) {
    case '연': return <>
      <Path d="M 46 25 L 132 25 L 122 115 L 56 115 Z" fill={paper} />
      <Path d="M 46 25 L 132 25 L 89 70 Z M 132 25 L 122 115 L 89 70 Z" fill={trim} />
      <Path d="M 46 25 L 122 115 M 132 25 L 56 115 M 89 25 L 89 115 M 89 115 C 70 136 131 129 106 153 C 98 162 87 156 93 148" fill="none" />
      <Circle cx={89} cy={70} r={13} fill="#FBF6DE" />
    </>;
    case '제기': return <>
      {Array.from({ length: 8 }, (_, index) => <Path key={index}
        d="M 86 119 Q 53 96 53 43 Q 72 53 90 116 Z"
        fill={[trim, gold, '#EEE4CF'][index % 3]} transform={`rotate(${index * 9 - 18} 90 119)`} />)}
      <Ellipse cx={90} cy={121} rx={24} ry={11} fill={gold} />
      <Ellipse cx={90} cy={118} rx={22} ry={7} fill={paper} />
    </>;
    case '팽이': return <>
      <Path d="M 92 35 L 94 143 L 87 154 L 83 140 L 85 35 Z" fill={wood} />
      <Path d="M 35 81 Q 46 43 89 50 Q 135 46 142 84 L 94 138 Q 88 144 82 138 Z" fill={gold} />
      <Path d="M 35 82 Q 88 106 142 84 L 130 98 Q 88 118 46 96 Z M 55 108 Q 89 125 120 108 L 112 120 Q 87 133 66 120 Z" fill={trim} />
      <Path d="M 26 124 Q 21 138 57 142 M 149 108 Q 165 119 153 130" fill="none" stroke={trim} />
    </>;
    case '윷': return <>
      {[-21, -7, 8, 20].map((angle, index) => <G key={angle} transform={`rotate(${angle} 90 154)`}>
        <Rect x={83} y={26 + (index % 2) * 9} width={14} height={113} rx={7} fill={index % 2 ? paper : gold} />
        <Path d={index % 2 ? 'M 86 61 L 94 71 M 94 61 L 86 71 M 86 91 L 94 101 M 94 91 L 86 101' : 'M 88 45 L 88 123'} fill="none" />
      </G>)}
    </>;
    case '공기돌': return <>
      {([[65, 58, red], [118, 65, gold], [88, 95, indigo], [46, 114, '#9073AC'], [121, 127, '#738846']] as const).map(([x, y, fill]) =>
        <G key={x} transform={`translate(${x} ${y})`}><Path d="M -15 -6 L -7 -17 L 9 -16 L 16 -3 L 12 11 L -4 16 L -14 7 Z" fill={fill} />
          <Path d="M -8 -6 L -3 -10 L 5 -9" stroke="#FFF2D3" fill="none" /></G>)}
    </>;
    case '복주머니': return <>
      <Path d="M 57 42 Q 87 32 123 41 L 109 62 Q 143 76 142 115 Q 130 149 90 147 Q 45 147 38 115 Q 36 80 70 62 Z" fill={trim} />
      <Path d="M 61 64 Q 90 73 116 64 M 89 69 Q 112 49 121 75 Q 126 89 127 105 M 86 70 Q 64 66 64 92" fill="none" stroke={gold} strokeWidth={5} />
      <Path d="M 90 89 L 95 102 L 109 104 L 99 114 L 102 128 L 90 122 L 78 128 L 81 114 L 71 104 L 85 102 Z" fill={paper} stroke={gold} />
    </>;
    case '부채': return <>
      <Path d="M 28 88 Q 35 48 90 32 Q 140 47 151 88 L 90 144 Z" fill={paper} />
      <Path d="M 29 88 Q 55 96 90 77 Q 120 96 151 88 L 90 144 Z" fill={trim} />
      <Path d="M 90 144 L 90 35 M 90 144 L 54 55 M 90 144 L 125 54 M 90 144 L 90 156" fill="none" />
      <Circle cx={90} cy={144} r={4} fill={gold} />
    </>;
    case '고무신': return <>
      {[[-5, -26], [9, 15]].map(([x, y]) => <G key={x} transform={`translate(${x} ${y})`}>
        <Path d="M 35 91 Q 22 77 37 73 Q 54 69 68 84 Q 80 97 124 83 Q 146 77 146 99 L 142 112 Q 96 131 47 110 Z" fill={trim} />
        <Path d="M 78 95 Q 105 96 131 88 Q 143 90 137 99 Q 102 113 78 95 Z" fill="#402F2C" />
        <Path d="M 38 102 Q 75 125 142 106" fill="none" stroke={paper} />
      </G>)}
    </>;
    case '지게': return <>
      <Path d="M 94 45 Q 105 16 112 29 L 129 147 M 86 45 Q 75 16 68 29 L 51 147 M 63 62 L 117 62 M 59 91 L 121 91 M 55 121 L 125 121"
        fill="none" stroke={wood} strokeWidth={9} />
      <Path d="M 64 62 L 117 62 L 108 97 L 73 97 Z" fill={gold} />
      <Path d="M 76 51 Q 53 82 84 103 M 105 51 Q 128 82 96 103" stroke={trim} strokeWidth={5} fill="none" />
    </>;
    case '호롱불': return <>
      <Path d="M 79 91 Q 65 71 90 34 Q 92 56 103 64 Q 117 89 94 100 Z" fill={gold} />
      <Path d="M 88 94 Q 82 84 94 70 Q 105 91 95 100 Z" fill="#FFE993" />
      <Path d="M 82 111 L 93 91 M 45 113 Q 90 100 135 114 L 117 137 Q 88 157 57 135 Z" fill={trim} />
      <Ellipse cx={91} cy={114} rx={44} ry={7} fill={paper} />
    </>;
    case '괘종시계': return <>
      <Path d="M 48 146 L 48 48 Q 50 20 90 19 Q 130 20 132 48 L 132 146 Z" fill={wood} />
      <Circle cx={90} cy={58} r={25} fill={paper} />
      <Path d="M 90 41 L 90 58 L 104 65" fill="none" />
      <Rect x={67} y={91} width={46} height={43} rx={8} fill="#ECD8AB" />
      <Line x1={90} y1={94} x2={90} y2={115} /><Circle cx={90} cy={119} r={8} fill={gold} />
    </>;
    case '다듬잇돌': return <>
      <Path d="M 30 99 L 64 81 L 152 91 L 123 115 Z" fill="#B8B0A3" />
      <Path d="M 30 99 L 123 115 L 152 91 L 146 118 L 120 137 L 33 121 Z" fill="#77786C" />
      <Rect x={45} y={60} width={103} height={14} rx={7} fill={gold} transform="rotate(-13 45 60)" />
      <Rect x={43} y={82} width={94} height={13} rx={6} fill={wood} transform="rotate(-6 43 82)" />
    </>;
    case '맷돌': return <>
      <Path d="M 35 94 L 35 121 Q 89 153 145 121 L 145 94 Z" fill="#7D807B" />
      <Ellipse cx={90} cy={94} rx={55} ry={23} fill="#ADADA4" />
      <Path d="M 39 73 L 39 90 Q 90 117 141 90 L 141 73 Z" fill="#91918B" />
      <Ellipse cx={90} cy={72} rx={51} ry={20} fill="#BBBDB4" />
      <Ellipse cx={85} cy={72} rx={10} ry={5} fill={ink} />
      <Path d="M 136 84 Q 157 85 154 67 L 155 51" fill="none" stroke={wood} strokeWidth={8} />
      <Circle cx={155} cy={51} r={5} fill={gold} />
    </>;
    case '가마솥': return <>
      <Path d="M 35 78 Q 35 124 54 134 Q 87 153 124 134 Q 143 117 144 78 Z" fill="#474D4E" />
      <Path d="M 30 80 Q 87 51 150 80 Q 90 108 30 80 Z" fill="#6D7272" />
      <Path d="M 77 70 L 77 62 Q 89 49 104 62 L 104 70" fill="none" stroke="#313737" strokeWidth={7} />
      <Path d="M 32 92 L 19 92 M 152 92 L 162 92" fill="none" stroke="#474D4E" strokeWidth={8} />
    </>;
    case '항아리': return <>
      <Path d="M 57 49 L 63 64 C 25 86 28 139 63 147 Q 90 157 118 147 C 153 128 151 85 119 64 L 123 49 Z" fill={wood} />
      <Ellipse cx={90} cy={50} rx={34} ry={10} fill="#C88150" />
      <Ellipse cx={90} cy={49} rx={25} ry={5} fill="#654432" />
      <Path d="M 40 98 Q 91 127 140 98 M 44 121 Q 91 146 136 121" fill="none" stroke={gold} />
    </>;
    case '절구': return <>
      <Path d="M 50 82 L 61 143 Q 90 155 119 143 L 130 82 Z" fill={wood} />
      <Ellipse cx={90} cy={82} rx={40} ry={13} fill={gold} />
      <Ellipse cx={90} cy={83} rx={30} ry={8} fill="#6C4C39" />
      <Rect x={88} y={32} width={17} height={66} rx={8} fill="#CD9361" transform="rotate(21 97 91)" />
      <Path d="M 69 103 L 73 138 M 111 104 L 106 137" fill="none" stroke={gold} />
    </>;
    case '장구': return <>
      <Path d="M 37 60 Q 91 89 142 60 L 142 119 Q 89 93 37 119 Z" fill={trim} />
      <Ellipse cx={37} cy={89} rx={16} ry={37} fill={paper} />
      <Ellipse cx={142} cy={89} rx={17} ry={37} fill={paper} />
      <Path d="M 42 57 L 135 115 L 42 111 L 135 59 L 42 87 L 135 86" fill="none" stroke={gold} />
    </>;
    case '북': return <>
      <Path d="M 65 53 L 112 57 Q 154 97 112 131 L 65 136 Z" fill={trim} />
      <Ellipse cx={63} cy={94} rx={34} ry={43} fill={wood} /><Ellipse cx={60} cy={94} rx={28} ry={36} fill={paper} />
      <Path d="M 95 68 L 129 77 M 98 91 L 133 93 M 93 116 L 127 112 M 119 49 L 149 122" fill="none" stroke={wood} strokeWidth={6} />
    </>;
    case '징': return <>
      <Path d="M 70 46 Q 78 12 105 22 Q 116 26 119 46" fill="none" stroke={trim} strokeWidth={7} />
      <Circle cx={94} cy={96} r={56} fill="#A96B35" /><Circle cx={94} cy={96} r={47} fill={gold} />
      <Circle cx={94} cy={96} r={34} fill="#F2C46A" stroke="#AC7436" />
      <Path d="M 146 145 L 118 96" stroke={wood} strokeWidth={6} /><Circle cx={117} cy={95} r={10} fill={trim} />
    </>;
    case '소고': return <>
      <Rect x={82} y={99} width={15} height={54} rx={6} fill={wood} />
      <Circle cx={89} cy={75} r={42} fill={trim} /><Circle cx={89} cy={75} r={34} fill={paper} />
      <Path d="M 57 78 Q 74 54 89 74 Q 105 94 121 72" fill="none" stroke={trim} />
      <Line x1={130} y1={138} x2={149} y2={63} stroke={gold} strokeWidth={7} />
    </>;
    case '꽹과리': return <>
      <Path d="M58 51Q63 28 89 27Q111 28 119 51" fill="none" stroke={trim} strokeWidth={6} />
      <Circle cx={89} cy={94} r={52} fill="#B57439" /><Circle cx={89} cy={94} r={43} fill={gold} />
      <Circle cx={89} cy={94} r={21} fill="#E2AA4C" stroke="#A97034" />
      <Path d="M141 144L111 105" stroke={wood} strokeWidth={7} /><Circle cx={111} cy={105} r={8} fill={trim} />
    </>;
    case '붕어빵': return <>
      <Path d="M43 71 Q73 39 118 61 L147 51 Q156 73 143 89 Q153 103 141 121 L116 110 Q76 134 39 106 Q24 94 43 71Z" fill="#D99C50" />
      <Path d="M47 74 Q75 51 115 68 Q125 75 125 98 Q74 127 42 103 Q32 90 47 74Z" fill="#F5CA78" />
      <Path d="M73 70 Q88 89 73 109 M90 66 Q105 90 90 113 M106 71 Q120 89 108 108 M128 73l14-8 M130 93l11 6" fill="none" stroke="#AC692E" />
      <Circle cx={58} cy={82} r={4} fill="#A86C36" />
    </>;
    case '비빔밥': return <>
      <Path d="M33 83 Q37 130 63 138 Q90 148 118 138 Q146 128 149 83Z" fill="#586457" />
      <Ellipse cx={91} cy={84} rx={60} ry={41} fill="#F4DB9C" />
      <Path d="M43 78 Q51 59 79 52 L82 90 Q61 101 43 98Z" fill="#74963F" />
      <Path d="M92 55 Q114 52 135 71 L126 93 L96 84Z" fill="#CF794E" />
      <Path d="M97 100 L128 97 L133 108 Q111 127 78 119Z" fill="#B85140" />
      <Path d="M53 107 L63 90 L81 94 L74 118Z" fill="#DCAD58" />
      <Path d="M66 78 Q77 62 98 68 Q119 80 105 98 Q87 113 72 99 Q62 94 66 78Z" fill="#FFFAE5" />
      <Circle cx={89} cy={85} r={13} fill="#F1B43F" />
    </>;
    case '주먹밥': return <>
      <Ellipse cx={91} cy={118} rx={65} ry={23} fill="#A5C6AA" />
      <Path d="M37 107 L62 63 Q73 49 87 68 L112 104 Q113 124 77 127 Q36 127 37 107Z" fill="#FFF2D4" />
      <Path d="M88 104 L104 72 Q114 56 128 69 L146 103 Q149 121 122 125 Q91 124 88 104Z" fill="#FFF8DF" />
      <Path d="M61 98 Q76 93 89 99 L88 126 Q73 130 61 124Z M109 103 Q120 99 132 103 L131 123 Q120 127 109 123Z" fill="#456046" />
      <Path d="M54 94l5-4 M71 72l5 1 M88 93l5 4 M110 89l4-5 M122 81l5 1" stroke="#C28A50" fill="none" />
    </>;
    default: return <>
      <Path d="M 54 72 C 51 22 118 20 118 72" fill="none" stroke={trim} strokeWidth={5} />
      <Ellipse cx={85} cy={90} rx={39} ry={47} fill="#B48A53" />
      <Ellipse cx={85} cy={90} rx={32} ry={40} fill="#E7B966" />
      <Ellipse cx={85} cy={90} rx={17} ry={23} fill={gold} stroke="#AB7E48" />
      <Path d="M 141 134 L 106 87" stroke={wood} strokeWidth={7} /><Circle cx={105} cy={86} r={5} fill={wood} />
    </>;
  }
}

const glyphAtlases = [
  { source: 'word-icons', glyphs: wordChoiceGlyphs },
  { source: 'country-hints', glyphs: countryHintGlyphs },
  { source: '92-word-icons', glyphs: initialSoundIconData.glyphs as Record<string, number> },
];

export function RecallGlyph({ glyph, size, cropBorder = false }: { glyph: string; size: number; cropBorder?: boolean }) {
  const atlas = glyphAtlases.find(entry => Object.hasOwn(entry.glyphs, glyph));
  if (atlas) return <WorksheetAtlasPiece atlas={worksheetAtlases[atlas.source]} index={atlas.glyphs[glyph]} size={size} label="" cropBorder={cropBorder} />;
  return <Svg width={size} height={size} viewBox="0 0 92 92">
    {glyph === '🐢' && <G stroke="#435935" strokeWidth={2}>
      <Ellipse cx={71} cy={49} rx={15} ry={13} fill="#8FAC5F" /><Circle cx={77} cy={47} r={2} fill="#253E25" />
      <Path d="M 32 47 L 15 55 L 27 62 Z M 34 62 L 20 76 L 37 76 L 46 64 M 55 61 L 65 77 L 78 72 L 65 59" fill="#8FAC5F" />
      <Path d="M 23 58 C 24 15 65 15 70 55 Q 50 72 23 58 Z" fill="#819B52" />
      <Path d="M 35 34 L 46 45 L 58 33 M 46 45 L 45 59 M 26 53 L 46 45 L 65 53" fill="none" />
    </G>}
    {glyph === '👹' && <G stroke="#513631" strokeWidth={2}>
      <Path d="M 27 31 L 21 12 Q 23 7 37 24 M 62 24 Q 73 7 76 12 L 71 31" fill={gold} />
      <Path d="M 12 46 L 20 66 L 29 64 Q 49 91 70 63 L 80 66 L 85 46 L 76 42 Q 69 20 49 21 Q 28 20 21 42 Z" fill={red} />
      <Path d="M 33 45 L 42 48 M 66 44 L 57 48 M 37 61 Q 50 70 64 60" strokeLinecap="round" fill="none" />
      <Path d="M 42 65 L 43 57 L 48 66 M 58 65 L 59 57 L 64 62" fill="#FFF1CA" />
    </G>}
    {glyph === '♨️' && <G fill="none" stroke={red} strokeWidth={5} strokeLinecap="round">
      <Path d="M 20 58 Q 13 62 13 67 Q 46 84 79 67 Q 79 61 71 57 M 29 53 C 43 40 19 34 31 21 M 46 56 C 61 42 38 35 50 17 M 64 53 C 80 36 58 32 69 22" />
    </G>}
    {glyph === '🦜' && <G stroke="#315C42" strokeWidth={2.3} strokeLinejoin="round">
      <Path d="M37 56 L21 83 L39 78 L55 59Z" fill="#438B9B" />
      <Path d="M31 51 Q29 37 40 31 Q46 15 62 17 Q76 21 77 34 Q77 45 65 50 Q60 68 45 68 Q35 67 31 51Z" fill="#76A753" />
      <Path d="M38 47 Q50 37 60 44 Q54 63 42 61Z" fill="#4B8666" />
      <Path d="M52 30 Q65 21 75 30 Q75 42 63 46 Q53 45 52 30Z" fill="#F8D96B" />
      <Path d="M74 30 Q85 30 82 41 Q79 46 75 46 L76 40 L72 37Z" fill="#CA784B" />
      <Circle cx={67} cy={32} r={2.8} fill="#253323" stroke="none" />
      <Path d="M48 67 l-1 7 7 1 M56 65 l1 7 7 1 M32 77 H70" stroke="#74543D" fill="none" strokeLinecap="round" />
    </G>}
  </Svg>;
}

const landscape = {
  yard: ['#FFE6AC', '#CEDAA2', '#B1C279', '#FFF3C8'],
  forest: ['#E5ECD2', '#B4C49B', '#95AD78', '#FFF5CB'],
  water: ['#DDEEF0', '#B9D1C2', '#8ABBC4', '#FFF4C9'],
  night: ['#303E57', '#607360', '#849475', '#FFF1BF'],
};

export function RecallIllustration({ art, size }: { art: RecallArt; size: number }) {
  if (art.kind === 'atlas') return <WorksheetAtlasPiece atlas={worksheetAtlases[art.source]} index={art.index} size={size} label="제시 그림" />;
  if (art.kind === 'object') return <View accessible accessibilityLabel="제시 그림" style={styles.clip}>
    <Svg width={size} height={size} viewBox="0 0 180 180">
      <Rect width={180} height={180} rx={15} fill={['#F8EBCC', '#EEF1D7', '#E3EEEE', '#F6E7E8'][art.variant]} />
      <Circle cx={90} cy={87} r={65} fill="#FFFBEB" opacity={.68} />
      <Ellipse cx={90} cy={154} rx={53} ry={7} fill="#806748" opacity={.17} />
      <G stroke={ink} strokeWidth={2.1} strokeLinejoin="round" strokeLinecap="round">
        <ObjectDrawing item={art.item} variant={art.variant} />
      </G>
    </Svg>
  </View>;
  const [sky, hill, ground, light] = landscape[art.scenery];
  const width = size * 1.45;
  const height = size * .8;
  const flip = art.variant % 2 === 1;
  const feature = art.variant % art.glyphs.length;
  const positions = [[.48, .58], [.18, .66], [.78, .68]];
  return <View accessible accessibilityLabel="제시 그림" style={[styles.clip, { width, height }]}>
    <Svg width={width} height={height} viewBox="0 0 320 176">
      <Rect width={320} height={176} fill={sky} />
      <Circle cx={flip ? 55 : 263} cy={45} r={art.scenery === 'night' ? 19 : 26} fill={light} />
      <Path d={flip ? 'M0 111 Q52 72 150 108 T320 90 V176 H0Z' : 'M0 106 Q65 124 147 86 T320 96 V176 H0Z'} fill={hill} />
      <Path d={art.scenery === 'water' ? 'M0 126 Q96 114 160 121 T320 123 V176 H0Z' : 'M0 139 Q110 103 161 131 T320 117 V176 H0Z'} fill={ground} />
      <Path d={art.scenery === 'water' ? 'M22 153 H105 M136 144 H179 M221 157 H294' : 'M15 157 Q35 147 60 158 M223 161 Q262 145 301 157'}
        stroke="#FFF8DB" fill="none" strokeWidth={3} opacity={.6} strokeLinecap="round" />
      {art.scenery === 'night' && <Path d="M71 28v12 M65 34h12 M154 28v8 M150 32h8 M229 24v8 M225 28h8" stroke="#FFF1BF" strokeWidth={2} />}
    </Svg>
    {positions.map(([x, y], position) => {
      const glyph = art.glyphs[(feature + position) % art.glyphs.length];
      const side = height * (position === 0 ? .64 : .44);
      return <View key={position} aria-hidden style={{ position: 'absolute', top: height * y - side / 2,
        left: width * (flip ? 1 - x : x) - side / 2, width: side, height: side }}>
        <RecallGlyph glyph={glyph} size={side} />
      </View>;
    })}
  </View>;
}

const styles = StyleSheet.create({ clip: { alignSelf: 'center', borderRadius: 16, overflow: 'hidden' } });
